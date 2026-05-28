-- =============================================================================
-- FanVerse — COMPLETE DATABASE SETUP (single file)
-- =============================================================================
--
-- Run this ONCE in Supabase Dashboard → SQL Editor → New query → Run
--
-- Includes:
--   • Extensions, enums, tables, indexes
--   • Triggers (auto profile on signup, updated_at)
--   • Row Level Security (RLS) — all policies
--   • Grants for anon / authenticated roles
--   • Seed catalog (BTS, Stray Kids, BLACKPINK + sample prices)
--
-- Safe to re-run: uses IF NOT EXISTS / DROP IF EXISTS where possible.
-- Seed data runs only if the catalog is empty.
--
-- RESET (optional): uncomment SECTION 0 below, run file, then comment it back.
-- =============================================================================


-- =============================================================================
-- SECTION 0 — OPTIONAL TEARDOWN (uncomment to wipe everything and reinstall)
-- =============================================================================
/*
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists profiles_updated_at on public.profiles;
drop trigger if exists subscriptions_updated_at on public.subscriptions;

drop table if exists public.photocard_prices cascade;
drop table if exists public.wishlist_items cascade;
drop table if exists public.collection_items cascade;
drop table if exists public.photocards cascade;
drop table if exists public.members cascade;
drop table if exists public.groups cascade;
drop table if exists public.subscriptions cascade;
drop table if exists public.profiles cascade;

drop function if exists public.handle_new_user() cascade;
drop function if exists public.set_updated_at() cascade;

drop type if exists public.app_locale cascade;
drop type if exists public.currency_code cascade;
drop type if exists public.marketplace cascade;
drop type if exists public.card_condition cascade;
drop type if exists public.subscription_status cascade;
drop type if exists public.subscription_tier cascade;
*/


-- =============================================================================
-- SECTION 1 — EXTENSIONS
-- =============================================================================

create extension if not exists "uuid-ossp";


-- =============================================================================
-- SECTION 2 — ENUMS
-- =============================================================================

do $$ begin
  create type public.subscription_tier as enum ('free', 'premium', 'pro');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.subscription_status as enum ('active', 'canceled', 'past_due', 'trialing', 'incomplete');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.card_condition as enum ('mint', 'good', 'fair');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.marketplace as enum ('ebay_us', 'ebay_fr', 'pocamarket', 'vinted');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.currency_code as enum ('USD', 'EUR');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.app_locale as enum ('en', 'fr');
exception when duplicate_object then null;
end $$;


-- =============================================================================
-- SECTION 3 — TABLES
-- =============================================================================

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  locale public.app_locale not null default 'en',
  timezone text not null default 'UTC',
  currency public.currency_code not null default 'USD',
  subscription_tier public.subscription_tier not null default 'free',
  stripe_customer_id text unique,
  public_profile_slug text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Stripe subscriptions sync
create table if not exists public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stripe_subscription_id text unique not null,
  stripe_price_id text not null,
  tier public.subscription_tier not null,
  status public.subscription_status not null default 'incomplete',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Kpop groups & members
create table if not exists public.groups (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  agency text,
  debut_date date,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default uuid_generate_v4(),
  group_id uuid not null references public.groups(id) on delete cascade,
  name text not null,
  stage_name text,
  image_url text,
  created_at timestamptz not null default now()
);

-- Photocard catalog
create table if not exists public.photocards (
  id uuid primary key default uuid_generate_v4(),
  group_id uuid not null references public.groups(id) on delete cascade,
  member_id uuid references public.members(id) on delete set null,
  name text not null,
  album text,
  era text,
  version text,
  rarity text,
  image_url text,
  created_at timestamptz not null default now()
);

-- User collections
create table if not exists public.collection_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  photocard_id uuid not null references public.photocards(id) on delete cascade,
  condition public.card_condition,
  acquired_at date,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, photocard_id)
);

-- Wishlist
create table if not exists public.wishlist_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  photocard_id uuid not null references public.photocards(id) on delete cascade,
  max_price numeric(10, 2),
  currency public.currency_code not null default 'USD',
  notify_on_price_drop boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, photocard_id)
);

-- Market prices (scraped every 6h via cron / eBay API)
create table if not exists public.photocard_prices (
  id uuid primary key default uuid_generate_v4(),
  photocard_id uuid not null references public.photocards(id) on delete cascade,
  marketplace public.marketplace not null,
  price numeric(10, 2) not null,
  currency public.currency_code not null,
  listing_url text,
  scraped_at timestamptz not null default now()
);


-- =============================================================================
-- SECTION 3b — PATCH EXISTING TABLES (add missing columns on partial installs)
-- =============================================================================
-- If tables were created before this script, CREATE TABLE IF NOT EXISTS skips them.
-- These ALTERs bring old schemas up to date.

alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists locale public.app_locale not null default 'en';
alter table public.profiles add column if not exists timezone text not null default 'UTC';
alter table public.profiles add column if not exists currency public.currency_code not null default 'USD';
alter table public.profiles add column if not exists subscription_tier public.subscription_tier not null default 'free';
alter table public.profiles add column if not exists stripe_customer_id text;
alter table public.profiles add column if not exists public_profile_slug text;
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

alter table public.subscriptions add column if not exists current_period_start timestamptz;
alter table public.subscriptions add column if not exists current_period_end timestamptz;
alter table public.subscriptions add column if not exists cancel_at_period_end boolean not null default false;
alter table public.subscriptions add column if not exists created_at timestamptz not null default now();
alter table public.subscriptions add column if not exists updated_at timestamptz not null default now();

alter table public.groups add column if not exists agency text;
alter table public.groups add column if not exists debut_date date;
alter table public.groups add column if not exists image_url text;
alter table public.groups add column if not exists created_at timestamptz not null default now();

alter table public.members add column if not exists stage_name text;
alter table public.members add column if not exists image_url text;
alter table public.members add column if not exists created_at timestamptz not null default now();

alter table public.photocards add column if not exists album text;
alter table public.photocards add column if not exists era text;
alter table public.photocards add column if not exists version text;
alter table public.photocards add column if not exists rarity text;
alter table public.photocards add column if not exists image_url text;
alter table public.photocards add column if not exists created_at timestamptz not null default now();

alter table public.collection_items add column if not exists condition public.card_condition;
alter table public.collection_items add column if not exists acquired_at date;
alter table public.collection_items add column if not exists notes text;
alter table public.collection_items add column if not exists created_at timestamptz not null default now();

alter table public.wishlist_items add column if not exists max_price numeric(10, 2);
alter table public.wishlist_items add column if not exists currency public.currency_code not null default 'USD';
alter table public.wishlist_items add column if not exists notify_on_price_drop boolean not null default true;
alter table public.wishlist_items add column if not exists created_at timestamptz not null default now();

alter table public.photocard_prices add column if not exists listing_url text;
alter table public.photocard_prices add column if not exists scraped_at timestamptz not null default now();

-- Unique indexes (IF NOT EXISTS) for columns added above
create unique index if not exists profiles_username_key on public.profiles (username) where username is not null;
create unique index if not exists profiles_stripe_customer_id_key on public.profiles (stripe_customer_id) where stripe_customer_id is not null;
create unique index if not exists profiles_public_profile_slug_key on public.profiles (public_profile_slug) where public_profile_slug is not null;


-- Extra constraints (safe on fresh or existing installs)
do $$ begin
  alter table public.profiles add constraint profiles_public_slug_format check (
    public_profile_slug is null
    or public_profile_slug ~ '^[a-z0-9]([a-z0-9-]{0,28}[a-z0-9])?$'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  alter table public.wishlist_items add constraint wishlist_max_price_positive check (
    max_price is null or max_price > 0
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  alter table public.photocard_prices add constraint photocard_prices_positive check (
    price >= 0
  );
exception when duplicate_object then null;
end $$;


-- =============================================================================
-- SECTION 4 — INDEXES
-- =============================================================================

create index if not exists idx_photocard_prices_lookup
  on public.photocard_prices (photocard_id, scraped_at desc);

create index if not exists idx_photocard_prices_marketplace
  on public.photocard_prices (photocard_id, marketplace, scraped_at desc);

create index if not exists idx_collection_user
  on public.collection_items (user_id);

create index if not exists idx_collection_photocard
  on public.collection_items (photocard_id);

create index if not exists idx_wishlist_user
  on public.wishlist_items (user_id);

create index if not exists idx_wishlist_photocard
  on public.wishlist_items (photocard_id);

create index if not exists idx_photocards_group
  on public.photocards (group_id);

create index if not exists idx_photocards_member
  on public.photocards (member_id);

create index if not exists idx_members_group
  on public.members (group_id);

create index if not exists idx_subscriptions_user
  on public.subscriptions (user_id);

create index if not exists idx_subscriptions_stripe
  on public.subscriptions (stripe_subscription_id);

create index if not exists idx_profiles_public_slug
  on public.profiles (public_profile_slug)
  where public_profile_slug is not null;

create index if not exists idx_profiles_stripe_customer
  on public.profiles (stripe_customer_id)
  where stripe_customer_id is not null;


-- =============================================================================
-- SECTION 5 — FUNCTIONS & TRIGGERS
-- =============================================================================

-- Auto-create profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'display_name'
    ),
    coalesce(
      new.raw_user_meta_data->>'avatar_url',
      new.raw_user_meta_data->>'picture'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Auto-update updated_at timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists subscriptions_updated_at on public.subscriptions;
create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();


-- =============================================================================
-- SECTION 6 — ROW LEVEL SECURITY
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.collection_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.photocards enable row level security;
alter table public.photocard_prices enable row level security;

-- Profiles
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Public profiles are viewable" on public.profiles;
create policy "Public profiles are viewable"
  on public.profiles for select
  using (public_profile_slug is not null);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Subscriptions (Stripe webhook uses service_role — bypasses RLS)
drop policy if exists "Users view own subscription" on public.subscriptions;
create policy "Users view own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);

-- Catalog — public read
drop policy if exists "Groups are public" on public.groups;
create policy "Groups are public"
  on public.groups for select
  using (true);

drop policy if exists "Members are public" on public.members;
create policy "Members are public"
  on public.members for select
  using (true);

drop policy if exists "Photocards are public" on public.photocards;
create policy "Photocards are public"
  on public.photocards for select
  using (true);

drop policy if exists "Prices are public" on public.photocard_prices;
create policy "Prices are public"
  on public.photocard_prices for select
  using (true);

-- Collection — owner manages; public read when profile has slug
drop policy if exists "Users manage own collection" on public.collection_items;
create policy "Users manage own collection"
  on public.collection_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Public collections are viewable" on public.collection_items;
create policy "Public collections are viewable"
  on public.collection_items for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = collection_items.user_id
        and p.public_profile_slug is not null
    )
  );

-- Wishlist — owner only (private)
drop policy if exists "Users manage own wishlist" on public.wishlist_items;
create policy "Users manage own wishlist"
  on public.wishlist_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Service role inserts prices via cron (uses service_role key — bypasses RLS)
-- No insert policy needed for authenticated users on photocard_prices


-- =============================================================================
-- SECTION 7 — GRANTS
-- =============================================================================

grant usage on schema public to anon, authenticated;

grant select on public.groups to anon, authenticated;
grant select on public.members to anon, authenticated;
grant select on public.photocards to anon, authenticated;
grant select on public.photocard_prices to anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select on public.profiles to anon;

grant select, insert, update, delete on public.collection_items to authenticated;
grant select on public.collection_items to anon;

grant select, insert, update, delete on public.wishlist_items to authenticated;

grant select on public.subscriptions to authenticated;


-- =============================================================================
-- SECTION 8 — SEED DATA (catalog demo — skipped if groups already exist)
-- =============================================================================

do $$
begin
  if exists (select 1 from public.groups limit 1) then
    raise notice 'Seed skipped — catalog already populated.';
    return;
  end if;

  -- Groups
  insert into public.groups (id, name, slug, agency) values
    ('a1000001-0001-4000-8000-000000000001', 'BTS', 'bts', 'HYBE'),
    ('a1000001-0001-4000-8000-000000000002', 'Stray Kids', 'stray-kids', 'JYP'),
    ('a1000001-0001-4000-8000-000000000003', 'BLACKPINK', 'blackpink', 'YG');

  -- Members
  insert into public.members (id, group_id, name, stage_name) values
    ('b1000001-0001-4000-8000-000000000001', 'a1000001-0001-4000-8000-000000000001', 'Kim Namjoon', 'RM'),
    ('b1000001-0001-4000-8000-000000000002', 'a1000001-0001-4000-8000-000000000001', 'Kim Taehyung', 'V'),
    ('b1000001-0001-4000-8000-000000000003', 'a1000001-0001-4000-8000-000000000001', 'Jungkook', 'Jungkook'),
    ('b1000001-0001-4000-8000-000000000004', 'a1000001-0001-4000-8000-000000000002', 'Bang Chan', 'Bang Chan'),
    ('b1000001-0001-4000-8000-000000000005', 'a1000001-0001-4000-8000-000000000002', 'Felix', 'Felix'),
    ('b1000001-0001-4000-8000-000000000006', 'a1000001-0001-4000-8000-000000000003', 'Jennie', 'Jennie'),
    ('b1000001-0001-4000-8000-000000000007', 'a1000001-0001-4000-8000-000000000003', 'Lisa', 'Lisa');

  -- Photocards
  insert into public.photocards (id, group_id, member_id, name, album, era, version, rarity) values
    ('c1000001-0001-4000-8000-000000000001', 'a1000001-0001-4000-8000-000000000001', 'b1000001-0001-4000-8000-000000000002', 'Love Yourself 轉 Tear', 'Love Yourself: Tear', '2018', 'Version U', 'common'),
    ('c1000001-0001-4000-8000-000000000002', 'a1000001-0001-4000-8000-000000000001', 'b1000001-0001-4000-8000-000000000003', 'Proof Compact', 'Proof', '2022', 'Compact', 'common'),
    ('c1000001-0001-4000-8000-000000000003', 'a1000001-0001-4000-8000-000000000001', 'b1000001-0001-4000-8000-000000000001', 'Map of the Soul : 7', 'MOTS 7', '2020', 'Version 1', 'common'),
    ('c1000001-0001-4000-8000-000000000004', 'a1000001-0001-4000-8000-000000000002', 'b1000001-0001-4000-8000-000000000004', '5-STAR Digipack', '5-STAR', '2023', 'Digipack', 'common'),
    ('c1000001-0001-4000-8000-000000000005', 'a1000001-0001-4000-8000-000000000002', 'b1000001-0001-4000-8000-000000000005', 'MAXIDENT', 'MAXIDENT', '2022', 'Limited', 'rare'),
    ('c1000001-0001-4000-8000-000000000006', 'a1000001-0001-4000-8000-000000000002', 'b1000001-0001-4000-8000-000000000004', 'ODDINARY', 'ODDINARY', '2022', 'Scanning', 'common'),
    ('c1000001-0001-4000-8000-000000000007', 'a1000001-0001-4000-8000-000000000003', 'b1000001-0001-4000-8000-000000000006', 'Born Pink', 'Born Pink', '2022', 'Pink Version', 'common'),
    ('c1000001-0001-4000-8000-000000000008', 'a1000001-0001-4000-8000-000000000003', 'b1000001-0001-4000-8000-000000000007', 'Square Up', 'Square Up', '2018', 'Black Version', 'common'),
    ('c1000001-0001-4000-8000-000000000009', 'a1000001-0001-4000-8000-000000000001', 'b1000001-0001-4000-8000-000000000002', 'Butter Weverse', 'Butter', '2021', 'Weverse POB', 'pob'),
    ('c1000001-0001-4000-8000-000000000010', 'a1000001-0001-4000-8000-000000000002', 'b1000001-0001-4000-8000-000000000005', 'SKZOO Felix', 'SKZOO', '2023', 'SKZOO', 'merch');

  -- Sample market prices (eBay US / FR)
  insert into public.photocard_prices (photocard_id, marketplace, price, currency, listing_url) values
    ('c1000001-0001-4000-8000-000000000001', 'ebay_us', 12.50, 'USD', 'https://www.ebay.com'),
    ('c1000001-0001-4000-8000-000000000001', 'ebay_fr', 11.00, 'EUR', 'https://www.ebay.fr'),
    ('c1000001-0001-4000-8000-000000000002', 'ebay_us',  8.00, 'USD', 'https://www.ebay.com'),
    ('c1000001-0001-4000-8000-000000000003', 'ebay_us', 15.00, 'USD', 'https://www.ebay.com'),
    ('c1000001-0001-4000-8000-000000000004', 'ebay_us',  6.50, 'USD', 'https://www.ebay.com'),
    ('c1000001-0001-4000-8000-000000000005', 'ebay_us', 22.00, 'USD', 'https://www.ebay.com'),
    ('c1000001-0001-4000-8000-000000000005', 'ebay_fr', 19.50, 'EUR', 'https://www.ebay.fr'),
    ('c1000001-0001-4000-8000-000000000006', 'ebay_us',  9.00, 'USD', 'https://www.ebay.com'),
    ('c1000001-0001-4000-8000-000000000007', 'ebay_us', 14.00, 'USD', 'https://www.ebay.com'),
    ('c1000001-0001-4000-8000-000000000008', 'ebay_fr', 10.50, 'EUR', 'https://www.ebay.fr'),
    ('c1000001-0001-4000-8000-000000000009', 'ebay_us', 45.00, 'USD', 'https://www.ebay.com'),
    ('c1000001-0001-4000-8000-000000000010', 'ebay_us', 18.00, 'USD', 'https://www.ebay.com');

  raise notice 'Seed complete — 3 groups, 7 members, 10 photocards, 12 prices.';
end $$;


-- =============================================================================
-- SECTION 9 — BACKFILL PROFILES FOR EXISTING AUTH USERS (if any)
-- =============================================================================
-- Creates a profile row for users who signed up before this script was run.

insert into public.profiles (id, display_name, avatar_url)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name'),
  u.raw_user_meta_data->>'avatar_url'
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
);


-- =============================================================================
-- DONE ✓
-- =============================================================================
-- Verify:
--   select count(*) from public.groups;        -- expect 3
--   select count(*) from public.photocards;    -- expect 10
--   select count(*) from public.photocard_prices; -- expect 12
-- =============================================================================
