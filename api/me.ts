import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireUser } from './_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ctx = await requireUser(req, res);
  if (!ctx) return;

  const { data: profile, error: profileErr } = await ctx.admin
    .from('profiles')
    .select('id, email, full_name, plan, credits, created_at')
    .eq('id', ctx.user.id)
    .single();

  if (profileErr || !profile) {
    return res.status(500).json({ error: profileErr?.message || 'Failed to load profile' });
  }

  const { data: jobs } = await ctx.admin
    .from('render_jobs')
    .select('id, tool, status, resolution, duration_sec, preset, output_url, credits_cost, refunded, error_message, created_at')
    .eq('user_id', ctx.user.id)
    .order('created_at', { ascending: false })
    .limit(12);

  return res.status(200).json({
    profile,
    jobs: jobs || [],
  });
}
