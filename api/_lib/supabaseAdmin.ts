import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

let cachedAdmin: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdmin) return cachedAdmin;

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }

  cachedAdmin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedAdmin;
}

export interface AuthedContext {
  admin: SupabaseClient;
  user: User;
}

export async function requireUser(
  req: VercelRequest,
  res: VercelResponse
): Promise<AuthedContext | null> {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    res.status(401).json({ error: 'Missing Authorization Bearer token' });
    return null;
  }

  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.auth.getUser(token);
    if (error || !data.user) {
      res.status(401).json({ error: 'Invalid or expired session token' });
      return null;
    }

    // Ensure profile row exists even if user signed up before trigger setup
    await admin.from('profiles').upsert(
      {
        id: data.user.id,
        email: data.user.email || '',
        full_name:
          (data.user.user_metadata?.full_name as string | undefined) ||
          data.user.email?.split('@')[0] ||
          'Rider',
      },
      { onConflict: 'id', ignoreDuplicates: true }
    );

    return { admin, user: data.user };
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Authentication service misconfigured',
    });
    return null;
  }
}

export function getAppBaseUrl(req: VercelRequest): string {
  if (process.env.PUBLIC_APP_URL) {
    return process.env.PUBLIC_APP_URL.replace(/\/$/, '');
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || 'http';
  const host = req.headers.host || 'localhost:5173';
  return `${proto}://${host}`;
}
