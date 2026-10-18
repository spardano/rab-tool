-- ==============================================================================
-- SKRIP SETUP DATABASE SUPABASE UNTUK RAB ESTIMATOR
-- Jalankan skrip ini di SQL Editor pada Supabase Dashboard Anda.
-- ==============================================================================

-- 1. TABEL PROFIL PENGGUNA (public.profiles)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  instansi text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Aktifkan Row Level Security (RLS) pada profiles
alter table public.profiles enable row level security;

-- Policy RLS: User hanya bisa melihat profil miliknya sendiri
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Policy RLS: User hanya bisa mengupdate profil miliknya sendiri
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- 2. TRIGGER OTOMATIS: Salin data dari auth.users ke public.profiles saat register
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, instansi, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'instansi', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    instansi = coalesce(excluded.instansi, public.profiles.instansi),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
    updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- Hapus trigger lama jika ada, lalu pasang kembali
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 3. TABEL PROYEK RAB (public.projects)
create table if not exists public.projects (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  nama text not null,
  provinsi text not null,
  kota_kab text not null,
  tahun_anggaran integer not null,
  instansi text,
  daftar_harga text,
  ppn_persen numeric default 11,
  data jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index untuk pencarian cepat berdasarkan user
create index if not exists idx_projects_user_id on public.projects(user_id);

-- Aktifkan Row Level Security (RLS) pada projects
alter table public.projects enable row level security;

-- Policy RLS Projects: Pengguna hanya dapat mengakses & mengelola proyek miliknya sendiri
create policy "Users can view own projects"
  on public.projects for select
  using (auth.uid() = user_id);

create policy "Users can insert own projects"
  on public.projects for insert
  with check (auth.uid() = user_id);

create policy "Users can update own projects"
  on public.projects for update
  using (auth.uid() = user_id);

create policy "Users can delete own projects"
  on public.projects for delete
  using (auth.uid() = user_id);

