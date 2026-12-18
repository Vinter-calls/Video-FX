import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fal } from '@fal-ai/client';
import { requireUser } from '../_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ctx = await requireUser(req, res);
  if (!ctx) return;

  const jobId = String(req.query.id || '');
  if (!jobId) {
    return res.status(400).json({ error: 'Missing job id' });
  }

  const { data: job, error } = await ctx.admin
    .from('render_jobs')
    .select('*')
    .eq('id', jobId)
    .eq('user_id', ctx.user.id)
    .single();

  if (error || !job) {
    return res.status(404).json({ error: 'Render job not found' });
  }

  // Fallback polling check if Fal webhook hasn't arrived yet
  if (job.status === 'processing' && job.provider === 'fal' && job.provider_request_id && process.env.FAL_KEY) {
    try {
      fal.config({ credentials: process.env.FAL_KEY });
      const modelId =
        job.tool === 'bike-swap'
          ? process.env.FAL_BIKE_SWAP_MODEL || 'fal-ai/kling-video/o1/video-to-video'
          : job.tool === 'character-swap'
          ? process.env.FAL_CHAR_SWAP_MODEL || 'fal-ai/kling-video/o1/video-to-video'
          : process.env.FAL_BG_SWAP_MODEL || 'fal-ai/kling-video/o1/video-to-video';

      const statusInfo = await fal.queue.status(modelId, {
        requestId: job.provider_request_id,
        logs: false,
      });

      if (statusInfo.status === 'COMPLETED') {
        const result = await fal.queue.result(modelId, {
          requestId: job.provider_request_id,
        });
        const resultData = result.data as { video?: { url?: string }; image?: { url?: string } } | undefined;
        const outputUrl = resultData?.video?.url || resultData?.image?.url || null;

        if (outputUrl) {
          await ctx.admin
            .from('render_jobs')
            .update({ status: 'completed', output_url: outputUrl, updated_at: new Date().toISOString() })
            .eq('id', job.id);

          return res.status(200).json({ ...job, status: 'completed', output_url: outputUrl });
        }
      }
    } catch {
      // Non-fatal fallback check; keep returning processing status
    }
  }

  return res.status(200).json(job);
}
