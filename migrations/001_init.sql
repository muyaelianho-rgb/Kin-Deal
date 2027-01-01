create table if not exists users (
  id text primary key,
  email text not null unique,
  name text not null,
  password_hash text not null,
  role text not null default 'member',
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id text primary key,
  user_id text not null references users(id),
  token_hash text not null unique,
  csrf_hash text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists password_resets (
  id text primary key,
  user_id text not null references users(id),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz
);

create table if not exists security_events (
  id text primary key,
  kind text not null,
  detail text not null,
  ip text,
  created_at timestamptz not null default now()
);

create table if not exists rate_limits (
  key text primary key,
  count integer not null,
  reset_at timestamptz not null
);

create table if not exists saved_items (
  user_id text not null references users(id),
  property_id text not null,
  kind text not null,
  primary key (user_id, property_id, kind)
);

create table if not exists lease_follows (
  user_id text primary key references users(id),
  property_id text not null
);

create table if not exists maintenance_requests (
  id text primary key,
  user_id text not null references users(id),
  property_id text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists uploads (
  id text primary key,
  user_id text not null references users(id),
  mime text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists sessions_user_id_idx on sessions (user_id);
create index if not exists security_events_created_at_idx on security_events (created_at);
