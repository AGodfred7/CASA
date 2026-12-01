create table if not exists families (
  id text primary key,
  name text not null,
  code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists members (
  id text primary key,
  family_id text not null references families(id),
  slug text not null,
  name text not null,
  email text not null,
  password_hash text not null,
  role text not null,
  color smallint not null default 0,
  child boolean not null default false,
  created_at timestamptz not null default now(),
  unique (family_id, slug),
  unique (email)
);

create index if not exists members_family_idx on members (family_id);

create table if not exists invites (
  id text primary key,
  family_id text not null references families(id),
  email text not null,
  role text not null,
  token text not null unique,
  exp date not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists invites_family_idx on invites (family_id);
create index if not exists invites_token_idx on invites (token);

create table if not exists sessions (
  id text primary key,
  member_id text not null references members(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists sessions_member_idx on sessions (member_id);

create table if not exists family_state (
  family_id text primary key references families(id),
  version integer not null default 1,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists app_meta (
  k text primary key,
  v text not null
);
