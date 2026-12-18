import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.status(200).json({
    ok: true,
    service: 'videofx-india-api',
    configured: {
      supabase: Boolean(
        (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) &&
          process.env.SUPABASE_SERVICE_ROLE_KEY
      ),
      geminiNanoBanana: Boolean(process.env.GEMINI_API_KEY),
      falVideo: Boolean(process.env.FAL_KEY),
      razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    },
  });
}
