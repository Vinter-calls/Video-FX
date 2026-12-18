import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expectedSecret = process.env.RENDER_WEBHOOK_SECRET || '';
  const providedSecret = String(req.query.secret || '');
  if (expectedSecret) {
    const a = Buffer.from(expectedSecret);
    const b = Buffer.from(providedSecret);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ error: 'Invalid webhook secret' });
    }
  }

  const jobId = String(req.query.jobId || '');
  if (!jobId) {
    return res.status(400).json({ error: 'Missing jobId query param' });
  }

  const body = (req.body || {}) as {
    status?: string;
    error?: string;
    payload?: { video?: { url?: string }; images?: { url?: string }[] };
  };

  const admin = getSupabaseAdmin();

  if (body.status === 'ERROR' || body.error) {
    await admin.rpc('refund_job_credits', {
      p_job_id: jobId,
      p_error: body.error || 'Video render failed',
    });
    return res.status(200).json({ ok: true, refunded: true });
  }

  const outputUrl =
    body.payload?.video?.url || body.payload?.images?.[0]?.url || null;

  if (!outputUrl) {
    await admin.rpc('refund_job_credits', {
      p_job_id: jobId,
      p_error: 'Render finished without an output media URL',
    });
    return res.status(200).json({ ok: true, refunded: true });
  }

  await admin
    .from('render_jobs')
    .update({
      status: 'completed',
      output_url: outputUrl,
      updated_at: new Date().toISOString(),
    })
    .eq('id', jobId);

  return res.status(200).json({ ok: true, status: 'completed' });
}
