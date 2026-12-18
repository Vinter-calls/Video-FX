import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireUser } from '../_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ctx = await requireUser(req, res);
  if (!ctx) return;

  const { filename } = (req.body || {}) as { filename?: string };
  const safeName = (filename || 'clip.mp4')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(-80);
  const objectPath = `${ctx.user.id}/${Date.now()}-${safeName}`;

  const { data, error } = await ctx.admin.storage
    .from('uploads')
    .createSignedUploadUrl(objectPath);

  if (error || !data) {
    return res.status(500).json({ error: error?.message || 'Could not create upload URL' });
  }

  const { data: publicUrlData } = ctx.admin.storage
    .from('uploads')
    .getPublicUrl(objectPath);

  return res.status(200).json({
    path: objectPath,
    token: data.token,
    signedUrl: data.signedUrl,
    publicUrl: publicUrlData.publicUrl,
  });
}
