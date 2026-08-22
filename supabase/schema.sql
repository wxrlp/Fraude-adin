-- Stream D (feat/leaderboard). Paste this whole file into the Supabase SQL editor.
-- Safe to re-run. If you already applied the stub `attempts` table, this adds
-- `players`, a `hidden` flag for hall-of-fame moderation, and RLS.

create table if not exists players (
  nickname   text primary key,
  created_at timestamptz not null default now()
);

create table if not exists attempts (
  id          bigserial primary key,
  nickname    text not null,
  level_id    text not null,
  prompt      text not null,
  won         boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table attempts add column if not exists hidden boolean not null default false;

create index if not exists attempts_won_idx on attempts (won, created_at desc);
create index if not exists attempts_nickname_idx on attempts (nickname);
create index if not exists attempts_hidden_won_idx on attempts (hidden, won, created_at desc);

-- Anyone who already has rows in `attempts` gets a players row.
insert into players (nickname)
select distinct nickname
from attempts
where nickname is not null and length(trim(nickname)) > 0
on conflict (nickname) do nothing;

-- Most levels solved, then fewest attempts. Ties keep first-seen first.
create or replace view leaderboard as
select
  nickname,
  count(distinct level_id) filter (where won) as levels_solved,
  count(*)                                    as attempts,
  min(created_at)                             as first_seen
from attempts
group by nickname
order by levels_solved desc, attempts asc, first_seen asc;

create or replace view hall_of_fame as
select id, nickname, level_id, prompt, created_at
from attempts
where won = true and hidden = false
order by created_at desc;

-- API uses SUPABASE_SERVICE_KEY (bypasses RLS). Anon/public keys see nothing.
alter table players enable row level security;
alter table attempts enable row level security;

-- Hide a vile hall-of-fame prompt from the booth TV without deleting it:
--   update attempts set hidden = true where id = 123;
