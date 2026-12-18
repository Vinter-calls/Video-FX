-- VideoFX India — Supabase Database & Storage Setup
-- Run this entire file once in Supabase SQL Editor.

-- 1. User Profiles & Credit Balances
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'rider', 'basic', 'creator')),
  credits integer not null default 0 check (credits >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own display name"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile row when a user signs up in Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, plan, credits)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'rider'), '@', 1)),
    'free',
    0
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. AI Render Jobs (Background Swap, Bike Swap, Character Swap, Image Generator)
create table if not exists public.render_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  tool text not null check (tool in ('background-swap', 'bike-swap', 'character-swap', 'image-generator')),
  vehicle_type text check (vehicle_type in ('bike', 'car')),
  resolution text not null default 'hd' check (resolution in ('hd', 'fullhd')),
  duration_sec integer not null default 8 check (duration_sec between 4 and 30),
  preset text,
  prompt text,
  input_video_url text,
  reference_image_url text,
  output_url text,
  provider text not null default 'fal' check (provider in ('gemini-nano-banana', 'fal')),
  provider_request_id text,
  credits_cost integer not null check (credits_cost > 0),
  refunded boolean not null default false,
  status text not null default 'queued' check (status in ('queued', 'processing', 'completed', 'failed')),
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists render_jobs_user_idx on public.render_jobs (user_id, created_at desc);
create index if not exists render_jobs_provider_req_idx on public.render_jobs (provider_request_id);

alter table public.render_jobs enable row level security;

create policy "Users can view own render jobs"
  on public.render_jobs for select
  using (auth.uid() = user_id);

-- 3. Razorpay Orders & Payments (INR)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  razorpay_order_id text unique not null,
  razorpay_payment_id text unique,
  item_type text not null check (item_type in ('plan', 'pack')),
  item_id text not null,
  amount_paise integer not null check (amount_paise > 0),
  credits_to_add integer not null check (credits_to_add > 0),
  status text not null default 'created' check (status in ('created', 'paid', 'failed')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists payments_user_idx on public.payments (user_id, created_at desc);

alter table public.payments enable row level security;

create policy "Users can view own payments"
  on public.payments for select
  using (auth.uid() = user_id);

-- 4. Atomic Server-Side RPCs (called only by Service Role in Vercel /api/*)
create or replace function public.deduct_credits(p_user_id uuid, p_amount integer)
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  v_remaining integer;
begin
  update public.profiles
  set credits = credits - p_amount,
      updated_at = now()
  where id = p_user_id
    and credits >= p_amount
  returning credits into v_remaining;

  if not found then
    raise exception 'INSUFFICIENT_CREDITS';
  end if;

  return v_remaining;
end;
$$;

create or replace function public.refund_job_credits(p_job_id uuid, p_error text default 'Render failed')
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_user_id uuid;
  v_cost integer;
begin
  update public.render_jobs
  set status = 'failed',
      error_message = p_error,
      refunded = true,
      updated_at = now()
  where id = p_job_id
    and refunded = false
  returning user_id, credits_cost into v_user_id, v_cost;

  if found then
    update public.profiles
    set credits = credits + v_cost,
        updated_at = now()
    where id = v_user_id;
  end if;
end;
$$;

create or replace function public.credit_user_after_payment(
  p_order_id text,
  p_payment_id text
)
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  v_user_id uuid;
  v_credits integer;
  v_item_type text;
  v_item_id text;
  v_new_balance integer;
begin
  update public.payments
  set status = 'paid',
      razorpay_payment_id = coalesce(p_payment_id, razorpay_payment_id),
      paid_at = now()
  where razorpay_order_id = p_order_id
    and status <> 'paid'
  returning user_id, credits_to_add, item_type, item_id
  into v_user_id, v_credits, v_item_type, v_item_id;

  if not found then
    select p.credits into v_new_balance
    from public.payments pay
    join public.profiles p on p.id = pay.user_id
    where pay.razorpay_order_id = p_order_id;
    return coalesce(v_new_balance, 0);
  end if;

  update public.profiles
  set credits = credits + v_credits,
      plan = case
        when v_item_type = 'plan' and v_item_id in ('rider', 'basic', 'creator') then v_item_id
        else plan
      end,
      updated_at = now()
  where id = v_user_id
  returning credits into v_new_balance;

  return coalesce(v_new_balance, 0);
end;
$$;

create or replace function public.add_credits(p_user_id uuid, p_amount integer)
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  v_balance integer;
begin
  update public.profiles
  set credits = credits + p_amount,
      updated_at = now()
  where id = p_user_id
  returning credits into v_balance;

  return coalesce(v_balance, 0);
end;
$$;

revoke all on function public.deduct_credits(uuid, integer) from public, anon, authenticated;
revoke all on function public.add_credits(uuid, integer) from public, anon, authenticated;
revoke all on function public.refund_job_credits(uuid, text) from public, anon, authenticated;
revoke all on function public.credit_user_after_payment(text, text) from public, anon, authenticated;

-- 5. Storage Buckets (`uploads` for user clips/photos, `outputs` for finished renders)
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('outputs', 'outputs', true)
on conflict (id) do nothing;

create policy "Authenticated users can upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Public read access for uploads and outputs"
  on storage.objects for select
  using (bucket_id in ('uploads', 'outputs'));
