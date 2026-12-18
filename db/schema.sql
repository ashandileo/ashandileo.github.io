-- Story likes. Run once in the Neon SQL editor.
-- story_key is "<project slug>:<story id>".

create table if not exists story_likes (
  story_key  text not null,
  visitor    uuid not null,
  created_at timestamptz not null default now(),
  primary key (story_key, visitor)
);
