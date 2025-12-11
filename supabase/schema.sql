-- Ensure photo_uri and synced columns exist in Items table
alter table if exists public."Items"
  add column if not exists photo_uri text,
  add column if not exists synced boolean default false;
-- Supabase schema for Factory Inventory Management App
-- Run this script in Supabase SQL Editor

create table if not exists public."Warehouses" (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  latitude double precision,
  longitude double precision,
  contact_name text,
  contact_phone text,
  created_at timestamptz default now()
);

create table if not exists public."Rooms" (
  id uuid primary key default gen_random_uuid(),
  warehouse_id uuid references public."Warehouses"(id) on delete cascade,
  name text not null,
  level text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists public."Shelves" (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public."Rooms"(id) on delete cascade,
  label text not null,
  capacity integer,
  created_at timestamptz default now()
);

create table if not exists public."Items" (
  id uuid primary key default gen_random_uuid(),
  warehouse_id uuid references public."Warehouses"(id) on delete restrict,
  room_id uuid references public."Rooms"(id) on delete set null,
  shelf_id uuid references public."Shelves"(id) on delete set null,
  name text not null,
  sku text,
  barcode text,
  quantity integer default 0,
  unit text,
  expiry_date date,
  description text,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public."ItemPhotos" (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references public."Items"(id) on delete cascade,
  storage_path text not null,
  caption text,
  captured_at timestamptz default now()
);

create table if not exists public."ExpiryTracking" (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references public."Items"(id) on delete cascade,
  reminder_days integer[] default '{30,14,7}'::integer[],
  last_notified timestamptz,
  created_at timestamptz default now()
);

create table if not exists public."UserProfiles" (
  id uuid references auth.users(id) primary key,
  display_name text,
  role text default 'supervisor',
  avatar_url text,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public."Warehouses" enable row level security;
alter table public."Rooms" enable row level security;
alter table public."Shelves" enable row level security;
alter table public."Items" enable row level security;
alter table public."ItemPhotos" enable row level security;
alter table public."ExpiryTracking" enable row level security;
alter table public."UserProfiles" enable row level security;

-- Policies
create policy "Allow read for authenticated" on public."Warehouses"
  for select using (auth.role() = 'authenticated');
create policy "Allow CRUD for authenticated" on public."Warehouses"
  for all using (auth.role() = 'authenticated');

create policy "Allow read for authenticated" on public."Rooms"
  for select using (auth.role() = 'authenticated');
create policy "Allow CRUD for authenticated" on public."Rooms"
  for all using (auth.role() = 'authenticated');

create policy "Allow read for authenticated" on public."Shelves"
  for select using (auth.role() = 'authenticated');
create policy "Allow CRUD for authenticated" on public."Shelves"
  for all using (auth.role() = 'authenticated');

create policy "Allow read for authenticated" on public."Items"
  for select using (auth.role() = 'authenticated');
create policy "Allow CRUD for authenticated" on public."Items"
  for all using (auth.role() = 'authenticated');

create policy "Allow read for authenticated" on public."ItemPhotos"
  for select using (auth.role() = 'authenticated');
create policy "Allow CRUD for authenticated" on public."ItemPhotos"
  for all using (auth.role() = 'authenticated');

create policy "Allow read for authenticated" on public."ExpiryTracking"
  for select using (auth.role() = 'authenticated');
create policy "Allow CRUD for authenticated" on public."ExpiryTracking"
  for all using (auth.role() = 'authenticated');

create policy "Allow read own profile" on public."UserProfiles"
  for select using (auth.uid() = id);
create policy "Allow insert own profile" on public."UserProfiles"
  for insert with check (auth.uid() = id);
create policy "Allow update own profile" on public."UserProfiles"
  for update using (auth.uid() = id);
