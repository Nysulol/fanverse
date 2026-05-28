export type SubscriptionTier = "free" | "premium" | "pro";
export type SubscriptionStatus =
  | "active"
  | "canceled"
  | "past_due"
  | "trialing"
  | "incomplete";

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  locale: "en" | "fr";
  timezone: string;
  currency: "USD" | "EUR";
  subscription_tier: SubscriptionTier;
  stripe_customer_id: string | null;
  public_profile_slug: string | null;
  created_at: string;
  updated_at: string;
}

export interface Group {
  id: string;
  name: string;
  slug: string;
  agency: string | null;
  debut_date: string | null;
  image_url: string | null;
  created_at: string;
}

export interface Member {
  id: string;
  group_id: string;
  name: string;
  stage_name: string | null;
  image_url: string | null;
  created_at: string;
}

export interface Photocard {
  id: string;
  group_id: string;
  member_id: string | null;
  name: string;
  album: string | null;
  era: string | null;
  version: string | null;
  rarity: string | null;
  image_url: string | null;
  created_at: string;
}

export interface CollectionItem {
  id: string;
  user_id: string;
  photocard_id: string;
  condition: "mint" | "good" | "fair" | null;
  acquired_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  photocard_id: string;
  max_price: number | null;
  currency: "USD" | "EUR";
  notify_on_price_drop: boolean;
  created_at: string;
}

export interface PhotocardPrice {
  id: string;
  photocard_id: string;
  marketplace: "ebay_us" | "ebay_fr" | "pocamarket" | "vinted";
  price: number;
  currency: "USD" | "EUR";
  listing_url: string | null;
  scraped_at: string;
}
