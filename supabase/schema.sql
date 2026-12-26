-- Iyaara Robotics Learning Platform — Supabase Schema & RLS Policies

create extension if not exists "pgcrypto";

-- 1. Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text,
  avatar_url text,
  streak_count integer not null default 0,
  last_active_date date,
  is_pro boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Submissions table
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  problem_id text not null,
  status text not null check (status in ('Accepted', 'Wrong Answer', 'Error')),
  code text not null,
  runtime_ms numeric not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_user_problem
  on public.submissions (user_id, problem_id, created_at desc);

-- 3. User Notes table
create table if not exists public.user_notes (
  user_id uuid not null references auth.users (id) on delete cascade,
  problem_id text not null,
  content text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);

-- Enable Row-Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.submissions enable row level security;
alter table public.user_notes enable row level security;

-- Profiles RLS: users can only read/insert/update their own profile
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Submissions RLS: users can only read/insert their own submissions
create policy "Users can view own submissions"
  on public.submissions for select
  using (auth.uid() = user_id);

create policy "Users can insert own submissions"
  on public.submissions for insert
  with check (auth.uid() = user_id);

-- User Notes RLS: users can only read/write/delete their own notes
create policy "Users can view own notes"
  on public.user_notes for select
  using (auth.uid() = user_id);

create policy "Users can upsert own notes"
  on public.user_notes for insert
  with check (auth.uid() = user_id);

create policy "Users can update own notes"
  on public.user_notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own notes"
  on public.user_notes for delete
  using (auth.uid() = user_id);

-- Auto-create profile row on OAuth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'user_name', new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
