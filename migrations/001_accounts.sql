create table if not exists users (
  id text primary key,
  email text not null unique,
  name text not null,
  password_hash text not null,
  role text not null default 'owner',
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  token_hash text primary key,
  user_id text not null references users(id),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists login_attempts (
  id text primary key,
  email text not null,
  ip text not null,
  failed_at timestamptz not null default now()
);

create table if not exists listings (
  id text primary key,
  owner_id text not null references users(id),
  title text not null,
  deal text not null,
  category text not null,
  price integer not null,
  commune text not null,
  quartier text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  beds integer not null,
  baths integer not null,
  area integer not null,
  photo text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists saved_items (
  user_id text not null references users(id),
  property_id text not null,
  kind text not null,
  primary key (user_id, property_id, kind)
);

create table if not exists maintenance_requests (
  id text primary key,
  user_id text not null references users(id),
  property_id text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists login_attempts_email_idx on login_attempts (email, failed_at);
create index if not exists login_attempts_ip_idx on login_attempts (ip, failed_at);
create index if not exists listings_owner_idx on listings (owner_id);
