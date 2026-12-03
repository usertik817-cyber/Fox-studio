-- Enable pgcrypto for server-generated UUIDs if not already available.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  fax_id text not null unique,
  display_name text not null default 'سازنده',
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  category text not null default 'website' check (category in ('website', 'game', 'app')),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists projects_user_updated_idx on public.projects(user_id, updated_at desc);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;

create policy "Users can read their own profile" on public.profiles for select using (auth.uid() = user_id);
create policy "Users can update their own profile" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can read their own projects" on public.projects for select using (auth.uid() = user_id);
create policy "Users can create their own projects" on public.projects for insert with check (auth.uid() = user_id);
create policy "Users can update their own projects" on public.projects for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete their own projects" on public.projects for delete using (auth.uid() = user_id);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  new_fax_id text;
begin
  loop
    new_fax_id := 'FAX-' || lpad((floor(random() * 1000000))::bigint::text, 6, '0');
    exit when not exists (select 1 from public.profiles where fax_id = new_fax_id);
  end loop;
  insert into public.profiles (user_id, fax_id, display_name)
  values (new.id, new_fax_id, coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), 'سازنده'));
  return new;
end;
$$;

 drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

create or replace function public.set_project_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at before update on public.projects
for each row execute procedure public.set_project_updated_at();
