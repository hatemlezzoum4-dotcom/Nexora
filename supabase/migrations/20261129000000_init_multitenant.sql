-- =============================================================================
-- NEXORA — initial multi-tenant schema
--
-- Tenancy model
--   * A "company" is a tenant (a delivery company subscribed to NEXORA).
--   * Every tenant-owned row carries `company_id`.
--   * Access is granted through `company_members` (auth user <-> company + role).
--   * Row Level Security is enabled on every table; the browser only ever uses
--     the public anon key, so these policies ARE the security boundary.
--   * Cross-tenant references are impossible: child rows reference parents via
--     composite foreign keys (id, company_id).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Enums (keep in sync with src/lib/domain/*.ts)
-- -----------------------------------------------------------------------------
create type public.member_role as enum ('owner', 'admin', 'dispatcher', 'support', 'accountant');
create type public.member_status as enum ('active', 'invited', 'suspended');
create type public.agent_status as enum ('active', 'on_leave', 'inactive');
create type public.vehicle_type as enum ('motorcycle', 'car', 'van', 'truck');
create type public.order_status as enum (
  'pending', 'confirmed', 'picked_up', 'in_transit', 'out_for_delivery',
  'delivered', 'failed_attempt', 'returned', 'cancelled'
);
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'canceled');
create type public.invoice_status as enum ('open', 'paid', 'void');

-- -----------------------------------------------------------------------------
-- Platform tables (owned by NEXORA, not by a tenant)
-- -----------------------------------------------------------------------------
create table public.plans (
  id               text primary key,
  name             text not null,
  price_dzd        integer,               -- null = on quote
  max_orders_month integer,               -- null = unlimited
  max_agents       integer,
  max_members      integer,
  created_at       timestamptz not null default now()
);

insert into public.plans (id, name, price_dzd, max_orders_month, max_agents, max_members) values
  ('starter',    'Starter',    4900,  500,  5,    2),
  ('business',   'Business',   12900, 5000, 50,   15),
  ('enterprise', 'Enterprise', null,  null, null, null);

-- -----------------------------------------------------------------------------
-- Tenants
-- -----------------------------------------------------------------------------
create table public.companies (
  id             uuid primary key default gen_random_uuid(),
  name           text not null check (char_length(name) between 2 and 120),
  slug           text not null unique,
  email          text,
  phone          text,
  tax_id         text,
  wilaya_code    smallint check (wilaya_code between 1 and 58),
  address        text,
  default_locale text not null default 'fr' check (default_locale in ('fr', 'ar')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.company_members (
  id         uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  full_name  text not null,
  email      text not null,
  phone      text,
  role       public.member_role not null default 'dispatcher',
  status     public.member_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, user_id)
);
create index company_members_user_idx on public.company_members (user_id);

create table public.subscriptions (
  company_id         uuid primary key references public.companies (id) on delete cascade,
  plan_id            text not null references public.plans (id),
  status             public.subscription_status not null default 'trialing',
  trial_ends_at      timestamptz,
  current_period_end timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table public.invoices (
  id         uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  number     text not null unique,
  period     text not null,              -- 'YYYY-MM'
  amount_dzd integer not null check (amount_dzd >= 0),
  status     public.invoice_status not null default 'open',
  issued_at  timestamptz not null default now()
);
create index invoices_company_idx on public.invoices (company_id, issued_at desc);

-- -----------------------------------------------------------------------------
-- Tenant operational data
-- -----------------------------------------------------------------------------
create table public.delivery_agents (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references public.companies (id) on delete cascade,
  user_id      uuid references auth.users (id) on delete set null, -- future agent app login
  full_name    text not null,
  phone        text not null,
  vehicle_type public.vehicle_type not null default 'motorcycle',
  wilaya_codes smallint[] not null default '{}',
  status       public.agent_status not null default 'active',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (id, company_id)
);
create index delivery_agents_company_idx on public.delivery_agents (company_id);

create table public.customers (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies (id) on delete cascade,
  full_name   text not null,
  phone       text not null,
  email       text,
  wilaya_code smallint check (wilaya_code between 1 and 58),
  commune     text,
  address     text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (id, company_id),
  unique (company_id, phone)
);

create table public.orders (
  id                      uuid primary key default gen_random_uuid(),
  company_id              uuid not null references public.companies (id) on delete cascade,
  tracking_number         text not null unique,
  customer_id             uuid,
  recipient_name          text not null check (char_length(recipient_name) >= 2),
  recipient_phone         text not null,
  destination_wilaya_code smallint not null check (destination_wilaya_code between 1 and 58),
  destination_commune     text not null,
  address                 text not null,
  cod_amount              numeric(12, 2) not null default 0 check (cod_amount >= 0),
  delivery_fee            numeric(12, 2) not null default 0 check (delivery_fee >= 0),
  weight_kg               numeric(8, 2) check (weight_kg >= 0),
  notes                   text,
  status                  public.order_status not null default 'pending',
  agent_id                uuid,
  created_by              uuid references auth.users (id) on delete set null default auth.uid(),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  delivered_at            timestamptz,
  -- Composite FKs: an order can only reference an agent / customer of the SAME company.
  foreign key (agent_id, company_id) references public.delivery_agents (id, company_id) on delete set null (agent_id),
  foreign key (customer_id, company_id) references public.customers (id, company_id) on delete set null (customer_id),
  unique (id, company_id)
);
create index orders_company_created_idx on public.orders (company_id, created_at desc);
create index orders_company_status_idx on public.orders (company_id, status);
create index orders_agent_idx on public.orders (agent_id);

create table public.order_status_events (
  id         bigint generated always as identity primary key,
  company_id uuid not null,
  order_id   uuid not null,
  status     public.order_status not null,
  note       text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (order_id, company_id) references public.orders (id, company_id) on delete cascade
);
create index order_status_events_order_idx on public.order_status_events (order_id, created_at);

-- -----------------------------------------------------------------------------
-- Authorization helpers
-- SECURITY DEFINER so policies can read company_members without recursion.
-- -----------------------------------------------------------------------------
create function public.is_company_member(p_company_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.company_members m
    where m.company_id = p_company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  );
$$;

create function public.has_company_role(p_company_id uuid, p_roles public.member_role[])
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.company_members m
    where m.company_id = p_company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and m.role = any (p_roles)
  );
$$;

revoke all on function public.is_company_member(uuid) from public, anon;
revoke all on function public.has_company_role(uuid, public.member_role[]) from public, anon;
grant execute on function public.is_company_member(uuid) to authenticated;
grant execute on function public.has_company_role(uuid, public.member_role[]) to authenticated;

-- -----------------------------------------------------------------------------
-- Generic triggers
-- -----------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- A row can never be moved to another tenant.
create function public.prevent_company_change()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.company_id is distinct from old.company_id then
    raise exception 'company_id is immutable' using errcode = '42501';
  end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['company_members', 'delivery_agents', 'customers', 'orders', 'subscriptions'] loop
    execute format('create trigger %I_company_immutable before update on public.%I for each row execute function public.prevent_company_change()', t, t);
  end loop;
  foreach t in array array['companies', 'company_members', 'delivery_agents', 'customers', 'orders', 'subscriptions'] loop
    execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- Orders: tracking numbers, status machine and history
-- -----------------------------------------------------------------------------
-- "NX" + 10 chars from an unambiguous alphabet (matches src/lib/domain/tracking.ts)
create function public.generate_tracking_number()
returns text language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  bytes bytea := uuid_send(gen_random_uuid());
  out text := 'NX';
  i int;
begin
  for i in 0..9 loop
    out := out || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
  end loop;
  return out;
end;
$$;

-- Mirrors STATUS_TRANSITIONS in src/lib/domain/order-status.ts
create function public.is_valid_status_transition(p_from public.order_status, p_to public.order_status)
returns boolean language sql immutable set search_path = '' as $$
  select case p_from
    when 'pending'          then p_to in ('confirmed', 'cancelled')
    when 'confirmed'        then p_to in ('picked_up', 'cancelled')
    when 'picked_up'        then p_to in ('in_transit', 'returned')
    when 'in_transit'       then p_to in ('out_for_delivery', 'returned')
    when 'out_for_delivery' then p_to in ('delivered', 'failed_attempt')
    when 'failed_attempt'   then p_to in ('out_for_delivery', 'returned')
    else false
  end;
$$;

create function public.orders_before_write()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.tracking_number is null or new.tracking_number = '' then
      new.tracking_number := public.generate_tracking_number();
    end if;
    if new.status not in ('pending', 'confirmed') then
      raise exception 'new orders must start as pending or confirmed' using errcode = '23514';
    end if;
  elsif new.status is distinct from old.status then
    if not public.is_valid_status_transition(old.status, new.status) then
      raise exception 'invalid status transition % -> %', old.status, new.status using errcode = '23514';
    end if;
    if new.status = 'delivered' then
      new.delivered_at := now();
    end if;
  end if;
  if tg_op = 'UPDATE' and new.tracking_number is distinct from old.tracking_number then
    raise exception 'tracking_number is immutable' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger orders_before_write
  before insert or update on public.orders
  for each row execute function public.orders_before_write();

-- History rows are written only by this trigger (no client INSERT policy).
create function public.orders_log_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.order_status_events (company_id, order_id, status, created_by)
    values (new.company_id, new.id, new.status, auth.uid());
  end if;
  return null;
end;
$$;

create trigger orders_log_status
  after insert or update of status on public.orders
  for each row execute function public.orders_log_status();

-- -----------------------------------------------------------------------------
-- Company onboarding: sign-up metadata -> company + owner + trial
-- (called by Supabase Auth when a user is created)
-- -----------------------------------------------------------------------------
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_company_id uuid;
  v_name text := nullif(trim(meta ->> 'company_name'), '');
  v_wilaya smallint;
  v_locale text := case when meta ->> 'locale' = 'ar' then 'ar' else 'fr' end;
begin
  -- Users created without a company (e.g. invited employees, agents) are skipped.
  if v_name is null then
    return new;
  end if;

  begin
    v_wilaya := nullif(meta ->> 'wilaya_code', '')::smallint;
    if v_wilaya not between 1 and 58 then v_wilaya := null; end if;
  exception when others then
    v_wilaya := null;
  end;

  insert into public.companies (name, slug, email, phone, wilaya_code, default_locale)
  values (
    left(v_name, 120),
    trim(both '-' from regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g')) || '-' || substr(md5(gen_random_uuid()::text), 1, 6),
    new.email,
    meta ->> 'phone',
    v_wilaya,
    v_locale
  )
  returning id into v_company_id;

  insert into public.company_members (company_id, user_id, full_name, email, phone, role, status)
  values (v_company_id, new.id, coalesce(nullif(trim(meta ->> 'full_name'), ''), new.email), new.email, meta ->> 'phone', 'owner', 'active');

  insert into public.subscriptions (company_id, plan_id, status, trial_ends_at)
  values (v_company_id, 'business', 'trialing', now() + interval '14 days');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Public tracking for the customer app / tracking page.
-- Requires the tracking number AND the last 4 digits of the recipient phone.
-- Returns no personal data (no name, phone or address).
-- -----------------------------------------------------------------------------
create function public.track_shipment(p_tracking_number text, p_phone_last4 text)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'tracking_number', o.tracking_number,
    'status', o.status,
    'company_name', c.name,
    'destination_wilaya_code', o.destination_wilaya_code,
    'updated_at', o.updated_at,
    'events', coalesce((
      select jsonb_agg(jsonb_build_object('status', e.status, 'created_at', e.created_at) order by e.created_at)
      from public.order_status_events e
      where e.order_id = o.id
    ), '[]'::jsonb)
  )
  from public.orders o
  join public.companies c on c.id = o.company_id
  where o.tracking_number = upper(trim(p_tracking_number))
    and char_length(coalesce(p_phone_last4, '')) = 4
    and right(regexp_replace(o.recipient_phone, '\D', '', 'g'), 4) = p_phone_last4;
$$;

revoke all on function public.track_shipment(text, text) from public;
grant execute on function public.track_shipment(text, text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.plans               enable row level security;
alter table public.companies           enable row level security;
alter table public.company_members     enable row level security;
alter table public.subscriptions       enable row level security;
alter table public.invoices            enable row level security;
alter table public.delivery_agents     enable row level security;
alter table public.customers           enable row level security;
alter table public.orders              enable row level security;
alter table public.order_status_events enable row level security;

-- plans: public catalogue
create policy plans_read on public.plans for select to anon, authenticated using (true);

-- companies: members read; owner/admin update. Creation happens in handle_new_user().
create policy companies_select on public.companies for select to authenticated
  using (public.is_company_member(id));
create policy companies_update on public.companies for update to authenticated
  using (public.has_company_role(id, array['owner', 'admin']::public.member_role[]))
  with check (public.has_company_role(id, array['owner', 'admin']::public.member_role[]));

-- company_members: members see their colleagues; owner/admin manage non-owner rows.
-- Inserts (invitations) are done server-side with the service role, never by clients.
create policy members_select on public.company_members for select to authenticated
  using (public.is_company_member(company_id));
create policy members_update on public.company_members for update to authenticated
  using (role <> 'owner' and public.has_company_role(company_id, array['owner', 'admin']::public.member_role[]))
  with check (role <> 'owner' and public.has_company_role(company_id, array['owner', 'admin']::public.member_role[]));
create policy members_delete on public.company_members for delete to authenticated
  using (role <> 'owner' and public.has_company_role(company_id, array['owner', 'admin']::public.member_role[]));

-- subscriptions & invoices: read-only for owner/admin/accountant (written by NEXORA billing).
create policy subscriptions_select on public.subscriptions for select to authenticated
  using (public.has_company_role(company_id, array['owner', 'admin', 'accountant']::public.member_role[]));
create policy invoices_select on public.invoices for select to authenticated
  using (public.has_company_role(company_id, array['owner', 'admin', 'accountant']::public.member_role[]));

-- delivery_agents & customers
create policy agents_select on public.delivery_agents for select to authenticated
  using (public.is_company_member(company_id));
create policy agents_insert on public.delivery_agents for insert to authenticated
  with check (public.has_company_role(company_id, array['owner', 'admin']::public.member_role[]));
create policy agents_update on public.delivery_agents for update to authenticated
  using (public.has_company_role(company_id, array['owner', 'admin']::public.member_role[]))
  with check (public.has_company_role(company_id, array['owner', 'admin']::public.member_role[]));
create policy agents_delete on public.delivery_agents for delete to authenticated
  using (public.has_company_role(company_id, array['owner', 'admin']::public.member_role[]));

create policy customers_select on public.customers for select to authenticated
  using (public.is_company_member(company_id));
create policy customers_insert on public.customers for insert to authenticated
  with check (public.has_company_role(company_id, array['owner', 'admin', 'dispatcher', 'support']::public.member_role[]));
create policy customers_update on public.customers for update to authenticated
  using (public.has_company_role(company_id, array['owner', 'admin', 'dispatcher', 'support']::public.member_role[]))
  with check (public.has_company_role(company_id, array['owner', 'admin', 'dispatcher', 'support']::public.member_role[]));
create policy customers_delete on public.customers for delete to authenticated
  using (public.has_company_role(company_id, array['owner', 'admin']::public.member_role[]));

-- orders
create policy orders_select on public.orders for select to authenticated
  using (public.is_company_member(company_id));
create policy orders_insert on public.orders for insert to authenticated
  with check (public.has_company_role(company_id, array['owner', 'admin', 'dispatcher']::public.member_role[]));
create policy orders_update on public.orders for update to authenticated
  using (public.has_company_role(company_id, array['owner', 'admin', 'dispatcher', 'support']::public.member_role[]))
  with check (public.has_company_role(company_id, array['owner', 'admin', 'dispatcher', 'support']::public.member_role[]));
create policy orders_delete on public.orders for delete to authenticated
  using (public.has_company_role(company_id, array['owner', 'admin']::public.member_role[]));

-- order_status_events: read-only history for members (written by trigger).
create policy order_events_select on public.order_status_events for select to authenticated
  using (public.is_company_member(company_id));

-- -----------------------------------------------------------------------------
-- Privileges (defence in depth on top of RLS): anon gets no table access
-- except the public plan catalogue.
-- -----------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
grant select on public.plans to anon;

grant select on public.plans to authenticated;
grant select, update on public.companies to authenticated;
grant select, update, delete on public.company_members to authenticated;
grant select on public.subscriptions, public.invoices, public.order_status_events to authenticated;
grant select, insert, update, delete on public.delivery_agents, public.customers, public.orders to authenticated;
