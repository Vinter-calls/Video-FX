# VideoFX India — Vercel + Supabase + Razorpay + AI Setup Guide

This repository already contains both the **React/Vite frontend (`src/`)** and the **Vercel Serverless API backend (`api/`)**, plus the complete **Supabase Postgres + Storage SQL schema (`supabase/schema.sql`)**.

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are **unset**, the frontend runs cleanly in **Local Demo Mode**. Once configured, it automatically switches to live Supabase Auth, Razorpay INR UPI/Card checkout, Nano Banana image generation, and `fal.ai` async video rendering.

---

## Step 1 — Set Up Supabase (Database, Auth & Storage)

1. Create a new project on [Supabase](https://supabase.com/).
2. Open **SQL Editor → New Query**, paste the entire contents of `supabase/schema.sql`, and click **Run**.
   - Creates `profiles`, `render_jobs`, `payments` tables with Row Level Security (RLS).
   - Creates atomic credit RPCs (`deduct_credits`, `refund_job_credits`, `credit_user_after_payment`).
   - Creates public `uploads` and `outputs` Storage buckets.
3. In **Project Settings → API**, copy:
   - Project URL → `SUPABASE_URL` and `VITE_SUPABASE_URL`
   - `anon` public key → `VITE_SUPABASE_ANON_KEY`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` *(never prefix with `VITE_`!)*
4. In **Authentication → URL Configuration**, add your Vercel domain (e.g., `https://videofx.in` or `https://your-app.vercel.app`) to **Site URL** and **Redirect URLs**.

---

## Step 2 — Get Your AI & Payment Keys

1. **Google Gemini API (Nano Banana for Image Generator)**
   - Create an API key in [Google AI Studio](https://aistudio.google.com/).
   - Set `GEMINI_API_KEY` (uses `gemini-2.5-flash-image` by default).
2. **Fal.ai (Video-to-Video for Background Swap, Bike Swap, Character Swap)**
   - Create an API key in [fal.ai](https://fal.ai/).
   - Set `FAL_KEY` and override model IDs anytime via `FAL_BG_SWAP_MODEL`, `FAL_BIKE_SWAP_MODEL`, `FAL_CHAR_SWAP_MODEL`.
   - Generate a random string (`openssl rand -hex 24`) for `RENDER_WEBHOOK_SECRET`.
3. **Razorpay (INR UPI / GPay / PhonePe / Cards)**
   - Create an account in [Razorpay](https://razorpay.com/) (complete Indian business KYC for Live Mode).
   - Copy `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
   - Under **Account & Settings → Webhooks**, add:
     - URL: `https://YOUR_VERCEL_DOMAIN/api/webhooks/razorpay`
     - Events: `payment.captured`, `order.paid`
     - Copy webhook secret → `RAZORPAY_WEBHOOK_SECRET`.

---

## Step 3 — Deploy to Vercel

1. Push this repo to GitHub/GitLab/Bitbucket and import it in [Vercel](https://vercel.com/).
2. Vercel auto-detects `vercel.json` (static Vite SPA + `/api/*` serverless functions).
3. Add every variable from `.env.example` in **Vercel Project Settings → Environment Variables**.
4. Set `PUBLIC_APP_URL` to your deployed URL (e.g., `https://videofx.in`) so `fal.ai` render webhooks reach `/api/webhooks/render`.
5. Click **Deploy**, then test `/api/health` in your browser — all 4 flags (`supabase`, `geminiNanoBanana`, `falVideo`, `razorpay`) should read `true`.
