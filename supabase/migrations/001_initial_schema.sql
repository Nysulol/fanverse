-- FanVerse initial schema — Week 1 Foundation
-- Run in Supabase SQL Editor or via Supabase CLI

-- Extensions
create extension if not exists "uuid-ossp";

-- Enums
create type subscription_tier as enum ('free', 'premium', 'pro');
create type subscription_status as enum ('active', 'canceled', 'past_due', 'trialing', 'incomplete');
create type card_condition as enum ('mint', 'good', 'fair');
create type marketplace as enum ('ebay_us', 'ebay_fr', 'pocamarket', 'vinted');
create type currency_code as enum ('USD', 'EUR');
create type app_locale as enum ('en', 'fr');

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  locale app_locale not null default 'en',
  timezone text not null default 'UTC',
  currency currency_code not null default 'USD',
  subscription_tier subscription_tier not null default 'free',
  stripe_customer_id text unique,
  public_profile_slug text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Subscriptions (Stripe sync)
create table public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stripe_subscription_id text unique not null,
  stripe_price_id text not null,
  tier subscription_tier not null,
  status subscription_status not null default 'incomplete',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Kpop groups & members
create table public.groups (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  agency text,
  debut_date date,
  image_url text,
  created_at timestamptz not null default now()
);

create table public.members (
  id uuid primary key default uuid_generate_v4(),
  group_id uuid not null references public.groups(id) on delete cascade,
  name text not null,
  stage_name text,
  image_url text,
  created_at timestamptz not null default now()
);

-- Photocard catalog
create table public.photocards (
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
create table public.collection_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  photocard_id uuid not null references public.photocards(id) on delete cascade,
  condition card_condition,
  acquired_at date,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, photocard_id)
);

-- Wishlist
create table public.wishlist_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  photocard_id uuid not null references public.photocards(id) on delete cascade,
  max_price numeric(10, 2),
  currency currency_code not null default 'USD',
  notify_on_price_drop boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, photocard_id)
);

-- Market prices (scraped every 6h)
create table public.photocard_prices (
  id uuid primary key default uuid_generate_v4(),
  photocard_id uuid not null references public.photocards(id) on delete cascade,
  marketplace marketplace not null,
  price numeric(10, 2) not null,
  currency currency_code not null,
  listing_url text,
  scraped_at timestamptz not null default now()
);

create index idx_photocard_prices_lookup on public.photocard_prices (photocard_id, scraped_at desc);
create index idx_collection_user on public.collection_items (user_id);
create index idx_wishlist_user on public.wishlist_items (user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.collection_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.photocards enable row level security;
alter table public.photocard_prices enable row level security;

-- Profiles: users read/update own; public profiles readable by slug
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Public profiles are viewable"
  on public.profiles for select using (public_profile_slug is not null);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Catalog: public read
create policy "Groups are public"
  on public.groups for select using (true);

create policy "Members are public"
  on public.members for select using (true);

create policy "Photocards are public"
  on public.photocards for select using (true);

create policy "Prices are public"
  on public.photocard_prices for select using (true);

-- Collection & wishlist: owner only
create policy "Users manage own collection"
  on public.collection_items for all using (auth.uid() = user_id);

create policy "Users manage own wishlist"
  on public.wishlist_items for all using (auth.uid() = user_id);

-- Subscriptions: owner read only
create policy "Users view own subscription"
  on public.subscriptions for select using (auth.uid() = user_id);
