create extension if not exists pgcrypto;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  admin_token_hash text not null unique,
  title text not null,
  host_name text not null,
  intro text not null,
  status text not null default 'voting' check (status in ('draft', 'voting', 'confirmed')),
  confirmed_date_option_id uuid,
  confirmed_location_option_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.date_options (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  label text not null,
  date_label text not null,
  time_label text not null,
  hint text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.location_options (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  area text not null default '',
  note text not null default '',
  address text not null default '',
  lat double precision,
  lng double precision,
  provider text not null default 'manual',
  place_id text not null default '',
  category text not null default '',
  url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.events
  add constraint events_confirmed_date_option_fk
  foreign key (confirmed_date_option_id) references public.date_options(id)
  on delete set null;

alter table public.events
  add constraint events_confirmed_location_option_fk
  foreign key (confirmed_location_option_id) references public.location_options(id)
  on delete set null;

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  nickname text not null,
  created_at timestamptz not null default now()
);

create table public.date_votes (
  participant_id uuid not null references public.participants(id) on delete cascade,
  date_option_id uuid not null references public.date_options(id) on delete cascade,
  vote text not null check (vote in ('yes', 'maybe', 'no')),
  updated_at timestamptz not null default now(),
  primary key (participant_id, date_option_id)
);

create table public.location_votes (
  participant_id uuid not null references public.participants(id) on delete cascade,
  location_option_id uuid not null references public.location_options(id) on delete cascade,
  vote text not null check (vote in ('yes', 'maybe', 'no')),
  updated_at timestamptz not null default now(),
  primary key (participant_id, location_option_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  participant_id uuid references public.participants(id) on delete set null,
  nickname text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create index date_options_event_id_idx on public.date_options(event_id);
create index location_options_event_id_idx on public.location_options(event_id);
create index participants_event_id_idx on public.participants(event_id);
create index comments_event_id_idx on public.comments(event_id);

alter table public.events enable row level security;
alter table public.date_options enable row level security;
alter table public.location_options enable row level security;
alter table public.participants enable row level security;
alter table public.date_votes enable row level security;
alter table public.location_votes enable row level security;
alter table public.comments enable row level security;
