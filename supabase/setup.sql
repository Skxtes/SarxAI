-- SarxAI: database voor echte pushmeldingen.
-- Plak dit hele bestand in Supabase > SQL Editor > New query en klik op Run. Je mag het gerust twee keer draaien.

create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.push_devices (
  device_id   text primary key,
  subscription jsonb not null,
  updated_at  timestamptz not null default now()
);

create table if not exists public.push_queue (
  id        bigserial primary key,
  device_id text not null references public.push_devices(device_id) on delete cascade,
  fire_at   timestamptz not null,
  title     text not null,
  body      text not null,
  tag       text,
  sent      boolean not null default false
);
create index if not exists push_queue_due on public.push_queue (fire_at) where sent = false;

-- Niemand kan deze tabellen via de app-key lezen of schrijven; alleen de Edge Function (service role) kan dat.
alter table public.push_devices enable row level security;
alter table public.push_queue   enable row level security;

-- Elke minuut vraagt Supabase aan de functie om verschuldigde meldingen te versturen.
select cron.unschedule('sarxai-push-tick') where exists (select 1 from cron.job where jobname = 'sarxai-push-tick');
select cron.schedule(
  'sarxai-push-tick',
  '* * * * *',
  $$ select net.http_post(
       url     := 'https://jzwglrsghjpnqloyyaos.supabase.co/functions/v1/sarxai-push',
       headers := '{"Content-Type":"application/json"}'::jsonb,
       body    := '{"action":"tick"}'::jsonb
     ); $$
);
