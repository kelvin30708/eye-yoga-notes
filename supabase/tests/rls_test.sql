-- Run in the SQL editor: creates two throwaway users, checks isolation, then raises an exception so everything rolls back.
do $$
declare
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid();
  res text := ''; n int; j jsonb;
begin
  insert into auth.users (id, aud, role, email, instance_id) values
    (a, 'authenticated', 'authenticated', 'rls-test-a@example.invalid', '00000000-0000-0000-0000-000000000000'),
    (b, 'authenticated', 'authenticated', 'rls-test-b@example.invalid', '00000000-0000-0000-0000-000000000000');

  -- user A writes
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.practice_checks (practice_date, item_id) values ('2026-12-14', 'g1a'), ('2026-12-14', 'g4b');
  insert into public.vision_entries (client_id, measured_on, right_va, left_va, right_sph, note) values ('e1', '2026-12-14', 0.2, 0.9, -0.75, 'A');
  select count(*) into n from public.practice_checks; res := res || 'A sees own checks=' || n;

  -- user B
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.practice_checks; res := res || ' | B sees checks=' || n;
  select count(*) into n from public.vision_entries;  res := res || ' | B sees vision=' || n;
  update public.vision_entries set note = 'hacked'; get diagnostics n = row_count; res := res || ' | B update A rows=' || n;
  delete from public.practice_checks; get diagnostics n = row_count; res := res || ' | B delete A rows=' || n;
  begin
    insert into public.practice_checks (user_id, practice_date, item_id) values (a, '2026-12-14', 'x');
    res := res || ' | B insert as A: ALLOWED(!)';
  exception when insufficient_privilege then res := res || ' | B insert as A: denied';
  end;
  insert into public.practice_checks (practice_date, item_id) values ('2026-12-14', 'g1a');
  j := public.delete_my_data(); res := res || ' | B delete_my_data=' || j::text;

  -- A again: data intact, cannot move row to B, then wipe
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.vision_entries where note = 'A'; res := res || ' | A vision intact=' || n;
  begin
    update public.vision_entries set user_id = b; res := res || ' | A reassign to B: ALLOWED(!)';
  exception when insufficient_privilege then res := res || ' | A reassign to B: denied';
  end;
  j := public.delete_my_data(); res := res || ' | A delete_my_data=' || j::text;

  -- anon
  reset role;
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  set local role anon;
  begin
    perform count(*) from public.vision_entries; res := res || ' | anon select: ALLOWED(!)';
  exception when insufficient_privilege then res := res || ' | anon select: denied';
  end;
  begin
    perform public.delete_my_data(); res := res || ' | anon rpc: ALLOWED(!)';
  exception when insufficient_privilege then res := res || ' | anon rpc: denied';
  end;
  reset role;
  raise exception 'RLS_RESULTS %', res;
end $$;
