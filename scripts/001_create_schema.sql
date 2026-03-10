-- Create files table
create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  filename text not null,
  size integer not null,
  mime_type text,
  storage_path text not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create shares table for public access to files
create table if not exists public.shares (
  id text primary key,
  file_id uuid references public.files(id) on delete cascade,
  file_ids uuid[],
  user_id uuid not null references auth.users(id) on delete cascade,
  recipient_email text,
  message text,
  expires_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.files enable row level security;
alter table public.shares enable row level security;

-- Files policies - users can view, insert, update, delete their own files
create policy "files_select_own" on public.files for select using (auth.uid() = user_id);
create policy "files_insert_own" on public.files for insert with check (auth.uid() = user_id);
create policy "files_update_own" on public.files for update using (auth.uid() = user_id);
create policy "files_delete_own" on public.files for delete using (auth.uid() = user_id);

-- Shares policies
create policy "shares_select_own" on public.shares for select using (auth.uid() = user_id);
create policy "shares_insert_own" on public.shares for insert with check (auth.uid() = user_id);
create policy "shares_update_own" on public.shares for update using (auth.uid() = user_id);
create policy "shares_delete_own" on public.shares for delete using (auth.uid() = user_id);
create policy "shares_select_public" on public.shares for select using (true);
