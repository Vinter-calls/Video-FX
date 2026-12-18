import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';
import { fal } from '@fal-ai/client';
import { getAppBaseUrl, requireUser } from '../_lib/supabaseAdmin.js';
import { calculateCreditCost, type ResolutionId, type ToolId } from '../_lib/catalog.js';

const VALID_TOOLS: ToolId[] = ['background-swap', 'bike-swap', 'character-swap', 'image-generator'];

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ctx = await requireUser(req, res);
  if (!ctx) return;

  const {
    tool,
    vehicleType = 'bike',
    resolution = 'hd',
    durationSec = 8,
    preset = '',
    prompt = '',
    videoUrl,
    referenceImageUrl,
  } = (req.body || {}) as {
    tool?: ToolId;
    vehicleType?: 'bike' | 'car';
    resolution?: ResolutionId;
    durationSec?: number;
    preset?: string;
    prompt?: string;
    videoUrl?: string;
    referenceImageUrl?: string;
  };

  if (!tool || !VALID_TOOLS.includes(tool)) {
    return res.status(400).json({ error: 'Invalid tool' });
  }

  if (tool !== 'image-generator' && !videoUrl) {
    return res.status(400).json({ error: 'Uploaded videoUrl is required for video swaps' });
  }

  const safeResolution: ResolutionId = resolution === 'fullhd' ? 'fullhd' : 'hd';
  const safeDuration = Math.max(4, Math.min(30, Math.round(Number(durationSec) || 8)));
  const creditsCost = calculateCreditCost(tool, safeDuration, safeResolution);

  // 1. Atomically deduct credits on server
  const { data: remainingCredits, error: deductErr } = await ctx.admin.rpc('deduct_credits', {
    p_user_id: ctx.user.id,
    p_amount: creditsCost,
  });

  if (deductErr) {
    const isLowBalance = deductErr.message.includes('INSUFFICIENT_CREDITS');
    return res.status(isLowBalance ? 402 : 500).json({
      error: isLowBalance
        ? `Not enough credits (${creditsCost} needed). Please upgrade or top up via UPI.`
        : deductErr.message,
    });
  }

  const provider = tool === 'image-generator' ? 'gemini-nano-banana' : 'fal';

  // 2. Create render job row
  const { data: job, error: jobErr } = await ctx.admin
    .from('render_jobs')
    .insert({
      user_id: ctx.user.id,
      tool,
      vehicle_type: vehicleType === 'car' ? 'car' : 'bike',
      resolution: safeResolution,
      duration_sec: safeDuration,
      preset,
      prompt,
      input_video_url: videoUrl || null,
      reference_image_url: referenceImageUrl || null,
      provider,
      credits_cost: creditsCost,
      status: 'queued',
    })
    .select('id')
    .single();

  if (jobErr || !job) {
    // Roll back deducted credits if job row creation failed
    await ctx.admin.rpc('add_credits', { p_user_id: ctx.user.id, p_amount: creditsCost });
    return res.status(500).json({ error: jobErr?.message || 'Failed to create render job' });
  }

  // 3A. Image Generator -> Google Gemini API (Nano Banana)
  if (tool === 'image-generator') {
    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      await ctx.admin.rpc('refund_job_credits', {
        p_job_id: job.id,
        p_error: 'GEMINI_API_KEY not configured on server',
      });
      return res.status(503).json({ error: 'GEMINI_API_KEY not configured on server' });
    }

    try {
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      const finalPrompt = [preset, prompt]
        .filter(Boolean)
        .join(', ')
        .trim() || 'Empty Indian mountain highway at golden hour, dramatic dusk sky, cinematic';

      const response = await ai.models.generateContent({
        model: process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image',
        contents: `${finalPrompt}, photorealistic 9:16 vertical automotive backdrop photography, clean asphalt road, no text or watermarks`,
        config: {
          responseModalities: ['IMAGE'],
          imageConfig: { aspectRatio: '9:16' },
        },
      });

      const imgPart = response.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (!imgPart?.inlineData?.data) {
        throw new Error('Nano Banana did not return an image');
      }

      const mimeType = imgPart.inlineData.mimeType || 'image/png';
      const ext = mimeType.includes('jpeg') ? 'jpg' : 'png';
      const buffer = Buffer.from(imgPart.inlineData.data, 'base64');
      const outputPath = `${ctx.user.id}/${job.id}.${ext}`;

      const { error: uploadErr } = await ctx.admin.storage
        .from('outputs')
        .upload(outputPath, buffer, { contentType: mimeType, upsert: true });

      if (uploadErr) throw new Error(uploadErr.message);

      const { data: pub } = ctx.admin.storage.from('outputs').getPublicUrl(outputPath);

      await ctx.admin
        .from('render_jobs')
        .update({ status: 'completed', output_url: pub.publicUrl, updated_at: new Date().toISOString() })
        .eq('id', job.id);

      return res.status(200).json({
        jobId: job.id,
        status: 'completed',
        outputUrl: pub.publicUrl,
        creditsRemaining: remainingCredits,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image generation failed';
      await ctx.admin.rpc('refund_job_credits', { p_job_id: job.id, p_error: msg });
      return res.status(500).json({ error: `${msg} (credits refunded automatically)` });
    }
  }

  // 3B. Video Swaps -> Fal.ai Async Video Queue
  const falKey = process.env.FAL_KEY;
  if (!falKey) {
    await ctx.admin.rpc('refund_job_credits', {
      p_job_id: job.id,
      p_error: 'FAL_KEY not configured on server',
    });
    return res.status(503).json({ error: 'FAL_KEY not configured on server' });
  }

  try {
    fal.config({ credentials: falKey });

    const modelByTool: Record<Exclude<ToolId, 'image-generator'>, string> = {
      'background-swap': process.env.FAL_BG_SWAP_MODEL || 'fal-ai/kling-video/o1/video-to-video',
      'bike-swap': process.env.FAL_BIKE_SWAP_MODEL || 'fal-ai/kling-video/o1/video-to-video',
      'character-swap': process.env.FAL_CHAR_SWAP_MODEL || 'fal-ai/kling-video/o1/video-to-video',
    };

    const modelId = modelByTool[tool];
    const baseUrl = getAppBaseUrl(req);
    const webhookSecret = process.env.RENDER_WEBHOOK_SECRET || '';
    const webhookUrl = `${baseUrl}/api/webhooks/render?jobId=${encodeURIComponent(job.id)}&secret=${encodeURIComponent(webhookSecret)}`;

    const promptText = [
      tool === 'background-swap'
        ? `Keep the foreground ${vehicleType} and rider motion identical; replace only the background environment with: ${preset || prompt}`
        : tool === 'bike-swap'
        ? `Keep camera motion, road and lighting identical; swap the motorcycle to match reference: ${preset || prompt}`
        : `Keep motorcycle and garage identical; transform the rider into: ${preset || prompt}`,
      prompt,
    ]
      .filter(Boolean)
      .join('. ');

    const { request_id } = await fal.queue.submit(modelId, {
      input: {
        video_url: videoUrl,
        ...(referenceImageUrl ? { image_url: referenceImageUrl } : {}),
        prompt: promptText,
      },
      webhookUrl,
    });

    await ctx.admin
      .from('render_jobs')
      .update({
        status: 'processing',
        provider_request_id: request_id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', job.id);

    return res.status(202).json({
      jobId: job.id,
      status: 'processing',
      providerRequestId: request_id,
      creditsRemaining: remainingCredits,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to queue video render';
    await ctx.admin.rpc('refund_job_credits', { p_job_id: job.id, p_error: msg });
    return res.status(500).json({ error: `${msg} (credits refunded automatically)` });
  }
}
