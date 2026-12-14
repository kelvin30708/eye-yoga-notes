-- Eye Yoga tracker: per-user practice checklist + vision records.
-- Every row belongs to exactly one auth user; RLS limits each user to their own rows.

create table public.practice_checks (
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  practice_date date        not null,
  item_id       text        not null check (char_length(item_id) between 1 and 20),
  checked_at    timestamptz not null default now(),
  primary key (user_id, practice_date, item_id)
);
comment on table public.practice_checks is 'One row per checklist item a user ticked on a given day. Unticking deletes the row.';

create table public.vision_entries (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  client_id   text        not null check (char_length(client_id) between 1 and 60),
  measured_on date        not null,
  right_va    numeric(4,3) not null check (right_va > 0 and right_va <= 3),
  left_va     numeric(4,3) not null check (left_va  > 0 and left_va  <= 3),
  right_sph   numeric(4,2) check (abs(right_sph) <= 30),
  right_cyl   numeric(4,2) check (abs(right_cyl) <= 10),
  right_axis  smallint     check (right_axis between 0 and 180),
  left_sph    numeric(4,2) check (abs(left_sph) <= 30),
  left_cyl    numeric(4,2) check (abs(left_cyl) <= 10),
  left_axis   smallint     check (left_axis between 0 and 180),
  note        text        not null default '' check (char_length(note) <= 2000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint vision_entries_user_client_key unique (user_id, client_id)
);
comment on table public.vision_entries is 'Uncorrected visual acuity (decimal) per eye, optional glasses prescription, and a note. client_id is the id generated offline in the browser.';
comment on column public.vision_entries.right_va is 'Uncorrected decimal visual acuity, right eye (e.g. 0.2).';

create index vision_entries_user_date_idx on public.vision_entries (user_id, measured_on);

-- keep updated_at fresh
create function public.set_updated_at() returns trigger
language plpgsql security invoker set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

create trigger vision_entries_set_updated_at before update on public.vision_entries
for each row execute function public.set_updated_at();

-- Row Level Security
alter table public.practice_checks enable row level security;
alter table public.vision_entries  enable row level security;

create policy "own checks: select" on public.practice_checks for select to authenticated using ((select auth.uid()) = user_id);
create policy "own checks: insert" on public.practice_checks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own checks: update" on public.practice_checks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own checks: delete" on public.practice_checks for delete to authenticated using ((select auth.uid()) = user_id);

create policy "own vision: select" on public.vision_entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "own vision: insert" on public.vision_entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own vision: update" on public.vision_entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own vision: delete" on public.vision_entries for delete to authenticated using ((select auth.uid()) = user_id);

-- Data API privileges: signed-in users only, never anon
revoke all on table public.practice_checks, public.vision_entries from public, anon, authenticated;
grant select, insert, update, delete on table public.practice_checks, public.vision_entries to authenticated;

-- Let a user wipe all of their own data (runs with the caller's rights, so RLS still applies)
create function public.delete_my_data() returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  n_checks int; n_vision int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from public.practice_checks where user_id = uid; get diagnostics n_checks = row_count;
  delete from public.vision_entries  where user_id = uid; get diagnostics n_vision = row_count;
  return jsonb_build_object('practice_checks', n_checks, 'vision_entries', n_vision);
end $$;
comment on function public.delete_my_data() is 'Deletes every practice_checks and vision_entries row owned by the calling user.';
revoke execute on function public.delete_my_data() from public, anon;
grant execute on function public.delete_my_data() to authenticated;
