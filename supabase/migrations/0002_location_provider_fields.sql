alter table public.location_options
  add column if not exists address text not null default '',
  add column if not exists lat double precision,
  add column if not exists lng double precision,
  add column if not exists provider text not null default 'manual',
  add column if not exists place_id text not null default '',
  add column if not exists category text not null default '',
  add column if not exists url text not null default '';
