-- Optional starter schema for a future multi-user Supabase version.
-- This frontend MVP currently stores data in browser localStorage.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  college text,
  degree text,
  study_year text,
  location text,
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  category text not null,
  description text not null,
  deadline date,
  location text,
  mode text,
  tags text[] not null default '{}',
  eligibility text,
  source_url text not null,
  source_name text,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_opportunities (
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  status text not null default 'Interested',
  notes text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

alter table public.profiles enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.applications enable row level security;

create policy "Users can view their own profile" on public.profiles
for select using (auth.uid() = id);
create policy "Users can insert their own profile" on public.profiles
for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on public.profiles
for update using (auth.uid() = id);

create policy "Anyone can read published opportunities" on public.opportunities
for select using (true);

create policy "Users manage their own saved opportunities" on public.saved_opportunities
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their own applications" on public.applications
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
