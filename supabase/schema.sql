-- Stream D (feat/leaderboard) owns this. Paste into the Supabase SQL editor.

create table if not exists attempts (
  id          bigserial primary key,
  nickname    text not null,
  level_id    text not null,
  prompt      text not null,
  won         boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists attempts_won_idx on attempts (won, created_at desc);
create index if not exists attempts_nickname_idx on attempts (nickname);

-- Leaderboard: most levels solved, then fewest attempts to get there.
create or replace view leaderboard as
select
  nickname,
  count(distinct level_id) filter (where won) as levels_solved,
  count(*)                                    as attempts,
  min(created_at)                             as first_seen
from attempts
group by nickname
order by levels_solved desc, attempts asc;
