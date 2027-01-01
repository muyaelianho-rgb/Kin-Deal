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

create table if not exists rate_hits (
  id text primary key,
  bucket text not null,
  ip text not null,
  hit_at timestamptz not null default now()
);

create index if not exists password_resets_user_idx on password_resets (user_id);
create index if not exists security_events_created_at_idx on security_events (created_at);
create index if not exists rate_hits_bucket_idx on rate_hits (bucket, ip, hit_at);
