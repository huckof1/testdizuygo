export interface CityRecord {
  code: string;
  labels: Record<string, string>;
}

export interface Meta {
  sources: string[];
  cities: CityRecord[];
  popular_cities: CityRecord[];
  languages: string[];
}

export interface MediaItem {
  media_url: string;
}

export interface SourceVariant {
  source: string;
  source_url: string;
}

export interface Listing {
  id?: string;
  source: string;
  source_url: string;
  title?: string;
  listing_title?: string;
  description?: string;
  price_kzt?: number | null;
  city?: string;
  district?: string;
  rooms?: number | null;
  contact_phone?: string;
  contact_phone_preview?: string;
  whatsapp_url?: string;
  telegram_url?: string;
  source_account_name?: string;
  source_account_role?: string;
  published_at?: string;
  image_url?: string;
  media?: MediaItem[];
  owner_candidate?: boolean;
  matched_sources?: string[];
  source_variants?: SourceVariant[];
  duplicate_count?: number;
}

export interface SourceDiagnostic {
  source: string;
  status: "ok" | "partial" | "fallback_sample" | "failed" | string;
  fetched_count?: number;
  note?: string;
}

export interface Profile {
  subscriber_key?: string;
  language?: string;
  access_mode: "trial" | "subscription";
  onboarding_state?: string;
  city?: string | null;
  district?: string | null;
  rental_term: string;
  payment_period: string;
  min_price_kzt?: number | null;
  max_price_kzt?: number | null;
  min_rooms?: number | null;
  max_rooms?: number | null;
  published_range?: string | null;
  owner_only?: boolean;
  active?: boolean;
}

export interface ProfileResponse {
  profile: Profile;
  has_paid_access: boolean;
}

export interface ScanResponse {
  listings: Listing[];
  alerts: Listing[];
  count: number;
  source_diagnostics: SourceDiagnostic[];
}

export type ActiveSection = "home" | "filter" | "results";
export type ResultsTab = "listings" | "alerts" | "diagnostics";
export type ResultLane = "" | "all" | "owner_like" | "review";
