-- Tic Tac Toe Infinity — 3-Table Anonymous Multiplayer Schema (Custom Rooms, Public Lobby, Coin Stakes, 24h TTL + RLS)
create extension if not exists "pgcrypto";

create table if not exists public.online_rooms (
  id uuid primary key default gen_random_uuid(),
  code char(6) not null unique,
  room_name text not null default 'Custom Match',
  is_public boolean not null default true,
  coin_stake int not null default 0 check (coin_stake >= 0 and coin_stake <= 5000),
  host_uid uuid not null default auth.uid(),
  guest_uid uuid,
  mode text not null check (mode in ('classic', 'infinite')),
  size int not null check (size in (3, 5, 7)),
  status text not null default 'waiting' check (status in ('waiting', 'active', 'finished')),
  match_id uuid,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create table if not exists public.online_matches (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.online_rooms(id) on delete cascade,
  player_x_uid uuid not null,
  player_o_uid uuid not null,
  coin_stake int not null default 0,
  state jsonb not null,
  move_seq int not null default 0,
  turn_deadline timestamptz not null default (now() + interval '30 seconds'),
  reconnect_deadline timestamptz,
  last_emote jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.matchmaking_queue (
  id uuid primary key default gen_random_uuid(),
  player_uid uuid not null default auth.uid(),
  mode text not null check (mode in ('classic', 'infinite')),
  size int not null check (size in (3, 5, 7)),
  coin_stake int not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

alter table public.online_rooms enable row level security;
alter table public.online_matches enable row level security;
alter table public.matchmaking_queue enable row level security;

create policy "Read public waiting or participating rooms"
  on public.online_rooms for select
  using ((status = 'waiting' and is_public = true) or host_uid = auth.uid() or guest_uid = auth.uid());

create policy "Create own room"
  on public.online_rooms for insert
  with check (host_uid = auth.uid());

create policy "Join or update participating room"
  on public.online_rooms for update
  using (host_uid = auth.uid() or guest_uid = auth.uid() or status = 'waiting');

create policy "Participants read match"
  on public.online_matches for select
  using (player_x_uid = auth.uid() or player_o_uid = auth.uid());

create policy "Participants insert initial match"
  on public.online_matches for insert
  with check (player_x_uid = auth.uid() or player_o_uid = auth.uid());

create policy "Read own queue entry"
  on public.matchmaking_queue for select
  using (player_uid = auth.uid());

create policy "Enqueue self"
  on public.matchmaking_queue for insert
  with check (player_uid = auth.uid());

create policy "Leave queue"
  on public.matchmaking_queue for delete
  using (player_uid = auth.uid());

create or replace function public.cleanup_expired_online_state()
returns void language sql security definer as $$
  delete from public.online_rooms where expires_at < now();
  delete from public.matchmaking_queue where expires_at < now();
$$;
