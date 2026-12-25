-- Durable observations and per-recipient deliveries for confirmed subscriptions.
create table if not exists public.alert_observations (
  service_id text primary key,
  reading jsonb not null,
  observed_at timestamptz not null,
  last_incident_at timestamptz
);
alter table public.alert_subscriptions add column if not exists management_sent_at timestamptz;
create table if not exists public.alert_deliveries (
  id uuid primary key default gen_random_uuid(),
  service_id text not null,
  subscription_id uuid not null references public.alert_subscriptions(id),
  email text not null,
  detected_at timestamptz not null,
  reporters integer not null,
  threshold integer not null,
  status text not null default 'pending' check (status in ('pending','sending','sent','cancelled')),
  attempts integer not null default 0,
  leased_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (service_id, subscription_id, detected_at)
);
create index if not exists alert_deliveries_pending_idx on public.alert_deliveries(status, created_at);
alter table public.alert_observations enable row level security;
alter table public.alert_deliveries enable row level security;
revoke all on public.alert_observations, public.alert_deliveries from anon, authenticated;

create or replace function public.record_alert_observation(p_service_id text, p_reading jsonb)
returns integer language plpgsql security invoker set search_path = public as $$
declare
  prior public.alert_observations%rowtype;
  at_time timestamptz := (p_reading->>'updatedAt')::timestamptz;
  prior_count integer;
  current_count integer;
  prior_threshold integer;
  current_threshold integer;
  created_count integer := 0;
begin
  if at_time is null or at_time > now() or at_time < now() - interval '2 minutes' then return 0; end if;
  insert into public.alert_observations(service_id, reading, observed_at)
    values(p_service_id, p_reading, at_time) on conflict (service_id) do nothing;
  select * into prior from public.alert_observations where service_id = p_service_id for update;
  if prior.observed_at = at_time then return 0; end if;
  if p_reading->'signal'->>'level' = 'spike' and prior.reading->'signal'->>'level' = 'spike'
    and coalesce(p_reading->>'historyTruncated','false') <> 'true'
    and coalesce(prior.reading->>'historyTruncated','false') <> 'true'
    and at_time - prior.observed_at between interval '5 minutes' and interval '15 minutes'
    and (prior.last_incident_at is null or prior.last_incident_at < now() - interval '6 hours') then
    prior_count := (prior.reading->'signal'->>'currentReporters')::integer;
    current_count := (p_reading->'signal'->>'currentReporters')::integer;
    prior_threshold := (prior.reading->'signal'->>'spikeThreshold')::integer;
    current_threshold := (p_reading->'signal'->>'spikeThreshold')::integer;
    if prior_count >= greatest(6, prior_threshold) and current_count >= greatest(6, current_threshold) then
      insert into public.alert_deliveries(service_id, subscription_id, email, detected_at, reporters, threshold)
        select p_service_id, id, email, at_time, current_count, current_threshold
        from public.alert_subscriptions where service_id = p_service_id and status = 'active';
      get diagnostics created_count = row_count;
      if created_count > 0 then
        update public.alert_observations set last_incident_at = at_time where service_id = p_service_id;
      end if;
    end if;
  end if;
  update public.alert_observations set reading = p_reading, observed_at = at_time where service_id = p_service_id;
  return created_count;
end;
$$;

create or replace function public.claim_alert_delivery()
returns public.alert_deliveries language plpgsql security invoker set search_path = public as $$
declare item public.alert_deliveries%rowtype;
begin
  loop
    select * into item from public.alert_deliveries
      where (status = 'pending' or (status = 'sending' and leased_at < now() - interval '3 minutes'))
        and attempts < 5 and created_at > now() - interval '24 hours'
      order by created_at, id for update skip locked limit 1;
    if not found then return null; end if;
    if exists(select 1 from public.alert_subscriptions where id = item.subscription_id and status = 'active') then
      update public.alert_deliveries set status = 'sending', leased_at = now(), attempts = attempts + 1 where id = item.id returning * into item;
      return item;
    end if;
    update public.alert_deliveries set status = 'cancelled' where id = item.id;
  end loop;
end;
$$;

create or replace function public.finish_alert_delivery(p_id uuid, p_sent boolean)
returns void language plpgsql security invoker set search_path = public as $$
begin
  update public.alert_deliveries set status = case when p_sent then 'sent' else 'pending' end,
    sent_at = case when p_sent then now() else null end, leased_at = null
    where id = p_id and status = 'sending';
end;
$$;

create or replace function public.request_alert_management(p_service_id text, p_email text, p_client_hash text)
returns uuid language plpgsql security invoker set search_path = public as $$
declare found_id uuid;
begin
  if (select count(*) from public.alert_signup_attempts where client_hash = p_client_hash and created_at > now() - interval '1 hour') >= 5 then return null; end if;
  insert into public.alert_signup_attempts(client_hash) values(p_client_hash);
  select id into found_id from public.alert_subscriptions
    where service_id = p_service_id and email = p_email and status = 'active'
    for update;
  if found_id is null then return null; end if;
  if exists(select 1 from public.alert_subscriptions where id = found_id and management_sent_at > now() - interval '15 minutes') then return null; end if;
  update public.alert_subscriptions set management_sent_at = now() where id = found_id;
  return found_id;
end;
$$;

revoke all on function public.record_alert_observation(text,jsonb) from public, anon, authenticated;
revoke all on function public.claim_alert_delivery() from public, anon, authenticated;
revoke all on function public.finish_alert_delivery(uuid,boolean) from public, anon, authenticated;
revoke all on function public.request_alert_management(text,text,text) from public, anon, authenticated;
grant execute on function public.record_alert_observation(text,jsonb) to service_role;
grant execute on function public.claim_alert_delivery() to service_role;
grant execute on function public.finish_alert_delivery(uuid,boolean) to service_role;
grant execute on function public.request_alert_management(text,text,text) to service_role;
