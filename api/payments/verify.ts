import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireUser } from '../_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ctx = await requireUser(req, res);
  if (!ctx) return;

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(503).json({ error: 'Razorpay key secret not configured' });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = (req.body || {}) as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing Razorpay verification fields' });
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const sigBuf = Buffer.from(razorpay_signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return res.status(400).json({ error: 'Invalid payment signature' });
  }

  // Ensure order belongs to this user before crediting
  const { data: paymentRow } = await ctx.admin
    .from('payments')
    .select('id, user_id')
    .eq('razorpay_order_id', razorpay_order_id)
    .eq('user_id', ctx.user.id)
    .single();

  if (!paymentRow) {
    return res.status(404).json({ error: 'Order not found for user' });
  }

  const { data: newBalance, error: rpcErr } = await ctx.admin.rpc('credit_user_after_payment', {
    p_order_id: razorpay_order_id,
    p_payment_id: razorpay_payment_id,
  });

  if (rpcErr) {
    return res.status(500).json({ error: rpcErr.message });
  }

  return res.status(200).json({
    ok: true,
    credits: newBalance,
  });
}
