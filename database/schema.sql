-- =============================================
-- ELITE PITCH — Database Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- Teams table
create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz default now()
);

-- Players table
create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  name text not null,
  position text not null,
  jersey_number int,
  created_at timestamptz default now()
);

-- Matches table
create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  home_team_id uuid references teams(id),
  away_team_id uuid references teams(id),
  home_score int default 0,
  away_score int default 0,
  date timestamptz default now(),
  status text default 'upcoming',
  half int default 1,
  match_time_seconds int default 0,
  created_at timestamptz default now()
);

-- Match events (the timeline)
create table if not exists match_events (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  player_id uuid references players(id),
  player_name text,
  team_id uuid references teams(id),
  event_type text not null,
  minute int not null,
  second int default 0,
  half int default 1,
  notes text,
  created_at timestamptz default now()
);

-- Training sessions
create table if not exists training_sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date timestamptz default now(),
  duration_minutes int,
  notes text,
  created_at timestamptz default now()
);

-- Training attendance
create table if not exists training_attendance (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references training_sessions(id) on delete cascade,
  player_id uuid references players(id),
  arrival_time text,
  status text default 'present',
  created_at timestamptz default now()
);

-- Drill results
create table if not exists drill_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references training_sessions(id) on delete cascade,
  player_id uuid references players(id),
  drill_name text not null,
  score numeric,
  unit text,
  notes text,
  created_at timestamptz default now()
);
