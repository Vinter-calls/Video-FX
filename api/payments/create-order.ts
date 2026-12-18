import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireUser } from '../_lib/supabaseAdmin.js';
import { SERVER_CATALOG } from '../_lib/catalog.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ctx = await requireUser(req, res);
  if (!ctx) return;

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(503).json({ error: 'Razorpay credentials not configured on server' });
  }

  const { itemType, itemId } = (req.body || {}) as {
    itemType?: 'plan' | 'pack';
    itemId?: string;
  };

  const catalogItem = SERVER_CATALOG[`${itemType}:${itemId}`];
  if (!catalogItem) {
    return res.status(400).json({ error: 'Invalid plan or credit pack' });
  }

  const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
  const orderRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: catalogItem.amountPaise,
      currency: 'INR',
      receipt: `rfx_${ctx.user.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        user_id: ctx.user.id,
        item_type: catalogItem.itemType,
        item_id: catalogItem.id,
        credits: String(catalogItem.creditsToAdd),
      },
    }),
  });

  const orderJson = (await orderRes.json()) as { id?: string; error?: { description?: string } };
  if (!orderRes.ok || !orderJson.id) {
    return res.status(502).json({
      error: orderJson.error?.description || 'Failed to create Razorpay order',
    });
  }

  const { error: dbErr } = await ctx.admin.from('payments').insert({
    user_id: ctx.user.id,
    razorpay_order_id: orderJson.id,
    item_type: catalogItem.itemType,
    item_id: catalogItem.id,
    amount_paise: catalogItem.amountPaise,
    credits_to_add: catalogItem.creditsToAdd,
    status: 'created',
  });

  if (dbErr) {
    return res.status(500).json({ error: dbErr.message });
  }

  return res.status(200).json({
    orderId: orderJson.id,
    amountPaise: catalogItem.amountPaise,
    currency: 'INR',
    keyId,
    label: catalogItem.label,
    userEmail: ctx.user.email,
  });
}
