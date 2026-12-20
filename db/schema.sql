-- Story likes. Run once in the Neon SQL editor.
-- story_key is "<project slug>:<story id>".

create table if not exists story_likes (
  story_key  text not null,
  visitor    uuid not null,
  created_at timestamptz not null default now(),
  primary key (story_key, visitor)
);

-- Job tracker (private, /tracker). Run once in the Neon SQL editor.
create table if not exists applications (
  id               serial primary key,
  company          text not null,
  role             text not null,
  applied_on       date not null,
  employment_type  text not null check (employment_type in ('full-time','freelance','contract','part-time','internship')),
  work_arrangement text not null check (work_arrangement in ('remote','hybrid','onsite')),
  location         text not null default '',
  source           text not null default '',
  url              text not null default '',
  salary_min       integer,
  salary_max       integer,
  currency         text not null default '',
  notes            text not null default '',
  created_at       timestamptz not null default now(),
  deleted_at       timestamptz
);

-- Every status an application moved to, with the day it happened. The latest one is its current status.
create table if not exists status_changes (
  id             serial primary key,
  application_id integer not null references applications(id) on delete cascade,
  status         text not null check (status in ('wishlist','applied','screening','interview','offer','rejected','ghosted','withdrawn','accepted')),
  changed_on     date not null,
  note           text not null default '',
  created_at     timestamptz not null default now()
);
create index if not exists status_changes_app on status_changes (application_id, changed_on desc, id desc);

-- Failed tracker logins, for rate limiting.
create table if not exists login_attempts (
  ip text not null,
  at timestamptz not null default now()
);
create index if not exists login_attempts_ip on login_attempts (ip, at);
