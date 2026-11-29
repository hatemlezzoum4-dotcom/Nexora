-- =============================================================================
-- Tenant-isolation tests. Each DO block raises on failure; the runner uses
-- ON_ERROR_STOP so the first failure aborts with a non-zero exit code.
-- =============================================================================
\set ON_ERROR_STOP 1

-- Assertion helper usable outside plpgsql blocks (psql variables are not
-- interpolated inside $$ bodies).
create function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'TEST FAILED: %', msg; end if;
end $$;

-- ---------- Fixtures (as superuser) -------------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'owner@alpha.test', '{"company_name":"Alpha Express","full_name":"Owner A","phone":"0555123456","wilaya_code":16,"locale":"fr"}'),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'owner@beta.test',  '{"company_name":"Beta Livraison","full_name":"Owner B","phone":"0661987654","wilaya_code":31,"locale":"ar"}'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'dispatch@alpha.test', '{}'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'accounts@alpha.test', '{}'),
  ('aaaaaaaa-0000-0000-0000-000000000004', 'admin@alpha.test', '{}'),
  ('cccccccc-0000-0000-0000-000000000001', 'nobody@test.test', '{}');

-- Test-only lookup table holding the generated company ids.
create table public._t (k text primary key, v uuid);
insert into public._t select 'A', id from public.companies where name = 'Alpha Express';
insert into public._t select 'B', id from public.companies where name = 'Beta Livraison';
grant select on public._t to authenticated, anon;

insert into public.company_members (company_id, user_id, full_name, email, role) values
  ((select v from public._t where k='A'), 'aaaaaaaa-0000-0000-0000-000000000002', 'Dispatcher A', 'dispatch@alpha.test', 'dispatcher'),
  ((select v from public._t where k='A'), 'aaaaaaaa-0000-0000-0000-000000000003', 'Accountant A', 'accounts@alpha.test', 'accountant'),
  ((select v from public._t where k='A'), 'aaaaaaaa-0000-0000-0000-000000000004', 'Admin A', 'admin@alpha.test', 'admin');

-- Company B data (as superuser)
insert into public.delivery_agents (id, company_id, full_name, phone)
values ('bbbbbbbb-1111-0000-0000-000000000001', (select v from public._t where k='B'), 'Agent B', '0770000000');
insert into public.orders (company_id, recipient_name, recipient_phone, destination_wilaya_code, destination_commune, address, cod_amount)
values ((select v from public._t where k='B'), 'Client B', '0550 11 22 33', 31, 'Oran', 'Rue B', 1000);

\echo '1. sign-up trigger creates company + owner + trial'
do $$ begin
  assert (select count(*) from public.companies) = 2, 'expected 2 companies';
  assert (select count(*) from public.company_members where role = 'owner') = 2, 'expected 2 owners';
  assert (select count(*) from public.subscriptions where status = 'trialing') = 2, 'expected 2 trials';
  assert (select default_locale from public.companies where name = 'Beta Livraison') = 'ar', 'locale not stored';
end $$;

-- ---------- Owner of company A ------------------------------------------------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-0000-0000-000000000001', true) \g /dev/null

\echo '2. owner A sees only company A data'
do $$ begin
  assert (select count(*) from public.companies) = 1, 'A sees other companies';
  assert (select id from public.companies) = (select v from public._t where k='A'), 'A sees wrong company';
  assert (select count(*) from public.company_members where company_id <> (select v from public._t where k='A')) = 0, 'A sees B members';
  assert (select count(*) from public.orders) = 0, 'A sees B orders';
  assert (select count(*) from public.delivery_agents) = 0, 'A sees B agents';
  assert (select count(*) from public.subscriptions) = 1, 'A should see own subscription only';
  assert (select count(*) from public.order_status_events) = 0, 'A sees B history';
end $$;

\echo '3. owner A can create agents and orders; tracking number + history generated'
do $$
declare v_order uuid; v_tn text;
begin
  insert into public.delivery_agents (id, company_id, full_name, phone)
  values ('aaaaaaaa-1111-0000-0000-000000000001', (select v from public._t where k='A'), 'Agent A', '0771111111');
  insert into public.orders (company_id, recipient_name, recipient_phone, destination_wilaya_code, destination_commune, address, cod_amount, agent_id)
  values ((select v from public._t where k='A'), 'Client A', '0555 12 34 56', 16, 'Hydra', 'Rue A', 6500, 'aaaaaaaa-1111-0000-0000-000000000001')
  returning id, tracking_number into v_order, v_tn;
  assert v_tn ~ '^NX[2-9A-HJ-NP-Z]{10}$', 'bad tracking number ' || v_tn;
  assert (select count(*) from public.order_status_events where order_id = v_order) = 1, 'creation event missing';
end $$;

\echo '4. owner A cannot write into company B'
do $$ begin
  begin
    insert into public.orders (company_id, recipient_name, recipient_phone, destination_wilaya_code, destination_commune, address)
    values ((select v from public._t where k='B'), 'Intrus', '0555000000', 16, 'X', 'Rue X');
    raise exception 'TEST FAILED: cross-tenant insert allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.delivery_agents (company_id, full_name, phone) values ((select v from public._t where k='B'), 'Intrus', '0555000000');
    raise exception 'TEST FAILED: cross-tenant agent insert allowed';
  exception when insufficient_privilege then null;
  end;
end $$;

\echo '5. order in A cannot reference an agent of B (composite FK)'
do $$ begin
  insert into public.orders (company_id, recipient_name, recipient_phone, destination_wilaya_code, destination_commune, address, agent_id)
  values ((select v from public._t where k='A'), 'Client A2', '0555000001', 16, 'Kouba', 'Rue A2', 'bbbbbbbb-1111-0000-0000-000000000001');
  raise exception 'TEST FAILED: cross-tenant agent reference allowed';
exception when foreign_key_violation then null;
end $$;

\echo '6. owner A cannot update/delete B rows (filtered out by RLS)'
do $$
declare n int;
begin
  update public.orders set notes = 'hacked' where company_id = (select v from public._t where k='B');
  get diagnostics n = row_count;
  assert n = 0, 'A updated B orders';
  delete from public.orders where company_id = (select v from public._t where k='B');
  get diagnostics n = row_count;
  assert n = 0, 'A deleted B orders';
  update public.companies set name = 'hacked' where id = (select v from public._t where k='B');
  get diagnostics n = row_count;
  assert n = 0, 'A renamed company B';
end $$;

\echo '7. rows cannot be moved to another tenant'
do $$ begin
  update public.orders set company_id = (select v from public._t where k='B') where recipient_name = 'Client A';
  raise exception 'TEST FAILED: company_id change allowed';
exception when insufficient_privilege then null;
end $$;

\echo '8. status machine enforced, history appended, tracking number immutable'
do $$
declare v_order uuid := (select id from public.orders where recipient_name = 'Client A');
begin
  begin
    update public.orders set status = 'delivered' where id = v_order;
    raise exception 'TEST FAILED: pending -> delivered allowed';
  exception when check_violation then null;
  end;
  update public.orders set status = 'confirmed' where id = v_order;
  assert (select count(*) from public.order_status_events where order_id = v_order) = 2, 'status event not logged';
  begin
    update public.orders set tracking_number = 'NX2222222222' where id = v_order;
    raise exception 'TEST FAILED: tracking number changed';
  exception when insufficient_privilege then null;
  end;
end $$;

\echo '9. clients cannot forge history, memberships, subscriptions or companies'
do $$ begin
  begin
    insert into public.order_status_events (company_id, order_id, status)
    select company_id, id, 'delivered' from public.orders limit 1;
    raise exception 'TEST FAILED: history insert allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.company_members (company_id, user_id, full_name, email, role)
    values ((select v from public._t where k='B'), 'aaaaaaaa-0000-0000-0000-000000000001', 'x', 'x', 'owner');
    raise exception 'TEST FAILED: membership insert allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.subscriptions set plan_id = 'enterprise';
    raise exception 'TEST FAILED: subscription update allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.companies (name, slug) values ('Fake', 'fake');
    raise exception 'TEST FAILED: company insert allowed';
  exception when insufficient_privilege then null;
  end;
end $$;
commit;

-- ---------- Roles inside company A --------------------------------------------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-0000-0000-000000000002', true) \g /dev/null
\echo '10. dispatcher: creates orders, cannot manage company/billing/agents'
do $$
declare n int;
begin
  insert into public.orders (company_id, recipient_name, recipient_phone, destination_wilaya_code, destination_commune, address)
  values ((select v from public._t where k='A'), 'Client D', '0555000002', 9, 'Blida', 'Rue D');
  assert (select count(*) from public.subscriptions) = 0, 'dispatcher sees billing';
  update public.companies set name = 'x';
  get diagnostics n = row_count;
  assert n = 0, 'dispatcher renamed company';
  begin
    insert into public.delivery_agents (company_id, full_name, phone) values ((select v from public._t where k='A'), 'x', '0555000003');
    raise exception 'TEST FAILED: dispatcher created agent';
  exception when insufficient_privilege then null;
  end;
end $$;
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-0000-0000-000000000003', true) \g /dev/null
\echo '11. accountant: read-only on orders, can read billing'
do $$ begin
  assert (select count(*) from public.orders) = 2, 'accountant should read company orders';
  assert (select count(*) from public.subscriptions) = 1, 'accountant should read billing';
  begin
    insert into public.orders (company_id, recipient_name, recipient_phone, destination_wilaya_code, destination_commune, address)
    values ((select v from public._t where k='A'), 'x', '0555000004', 16, 'x', 'xxxxx');
    raise exception 'TEST FAILED: accountant created order';
  exception when insufficient_privilege then null;
  end;
end $$;
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-0000-0000-000000000004', true) \g /dev/null
\echo '12. admin cannot demote or remove the owner, nor promote to owner'
do $$
declare n int;
begin
  update public.company_members set role = 'dispatcher' where role = 'owner';
  get diagnostics n = row_count;
  assert n = 0, 'admin demoted owner';
  delete from public.company_members where role = 'owner';
  get diagnostics n = row_count;
  assert n = 0, 'admin removed owner';
  begin
    update public.company_members set role = 'owner' where email = 'dispatch@alpha.test';
    raise exception 'TEST FAILED: admin promoted to owner';
  exception when insufficient_privilege then null;
  end;
end $$;
commit;

-- ---------- User without company ----------------------------------------------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'cccccccc-0000-0000-0000-000000000001', true) \g /dev/null
\echo '13. user without membership sees nothing'
do $$ begin
  assert (select count(*) from public.companies) = 0, 'outsider sees companies';
  assert (select count(*) from public.orders) = 0, 'outsider sees orders';
  assert (select count(*) from public.company_members) = 0, 'outsider sees members';
end $$;
commit;

-- ---------- Anonymous (public anon key) ---------------------------------------
begin;
set local role anon;
\echo '14. anon: no table access, plans readable'
do $$ begin
  assert (select count(*) from public.plans) = 3, 'anon cannot read plans';
  begin
    perform 1 from public.orders;
    raise exception 'TEST FAILED: anon read orders';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.companies;
    raise exception 'TEST FAILED: anon read companies';
  exception when insufficient_privilege then null;
  end;
end $$;
commit;

\echo '15. public tracking requires phone digits and exposes no personal data'
select tracking_number as tn from public.orders where recipient_name = 'Client B' \gset
begin;
set local role anon;
select (public.track_shipment(:'tn', '0000') is null) as wrong_digits_hidden \gset
select public.track_shipment(lower(:'tn'), '2233') as tracked \gset
commit;
select pg_temp.check(:'wrong_digits_hidden'::boolean, 'tracking leaked with wrong phone digits'),
       pg_temp.check((:'tracked'::jsonb ->> 'status') = 'pending', 'tracking lookup failed'),
       pg_temp.check(not (:'tracked'::jsonb ? 'recipient_name'), 'tracking leaks personal data'),
       pg_temp.check(jsonb_array_length(:'tracked'::jsonb -> 'events') = 1, 'tracking events missing') \g /dev/null

\echo 'ALL RLS TESTS PASSED'
