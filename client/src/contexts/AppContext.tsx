import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import { api, ApiError } from "@/lib/api";
import { FALLBACK_META } from "@/lib/fallback-data";
import { t, type Language } from "@/lib/i18n";
import type {
  Meta, Profile, Listing, SourceDiagnostic,
  ActiveSection, ResultsTab, ResultLane, ScanResponse, ProfileResponse,
} from "@/lib/types";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        initDataUnsafe?: { user?: { id: number } };
        MainButton: {
          setText: (text: string) => void;
          show: () => void;
          hide: () => void;
          onClick: (cb: () => void) => void;
        };
        HapticFeedback?: {
          impactOccurred: (style: string) => void;
          notificationOccurred: (type: string) => void;
        };
        showAlert?: (msg: string) => void;
      };
    };
  }
}

const ROOM_OPTIONS = [
  { value: "any", labelKey: "anyRooms", min: null as number | null, max: null as number | null },
  { value: "1-1", labelKey: "room1", min: 1, max: 1 },
  { value: "2-2", labelKey: "room2", min: 2, max: 2 },
  { value: "3-3", labelKey: "room3", min: 3, max: 3 },
  { value: "4-none", labelKey: "room4", min: 4, max: null as number | null },
];

const DEFAULT_PAID_PUBLISHED_RANGE = "last_30_days";

interface AppState {
  tg: NonNullable<typeof window.Telegram>['WebApp'] | null;
  meta: Meta | null;
  profile: Profile | null;
  hasPaidAccess: boolean;
  subscriberKey: string;
  allListings: Listing[];
  allAlerts: Listing[];
  listings: Listing[];
  alerts: Listing[];
  sourceDiagnostics: SourceDiagnostic[];
  source: string;
  lang: Language;
  hasSearched: boolean;
  activeSection: ActiveSection;
  activeResultsTab: ResultsTab;
  resultLane: ResultLane;
  badge: string;
  isScanning: boolean;
}

interface AppContextValue extends AppState {
  t: (key: string, vars?: Record<string, string>) => string;
  setLang: (lang: Language) => void;
  setActiveSection: (section: ActiveSection) => void;
  setActiveResultsTab: (tab: ResultsTab) => void;
  setResultLane: (lane: ResultLane) => void;
  setSource: (source: string) => void;
  chooseIntroMode: (mode: "subscription" | "trial") => Promise<void>;
  connectSubscriber: (key: string) => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => void;
  runScan: () => Promise<void>;
  roomOptions: typeof ROOM_OPTIONS;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

function resolveSubscriberKey(tg: NonNullable<typeof window.Telegram>['WebApp'] | null): string {
  const tgUserId = tg?.initDataUnsafe?.user?.id;
  if (tgUserId) return String(tgUserId);
  const urlValue = new URLSearchParams(window.location.search).get("subscriber_key") ?? "";
  if (urlValue) return urlValue;
  return localStorage.getItem("kaza-miniapp-subscriber-key") || "";
}

function createLocalProfile(): Profile {
  return {
    subscriber_key: "",
    language: "ru",
    access_mode: "trial",
    onboarding_state: "ready",
    city: null,
    district: null,
    min_price_kzt: null,
    max_price_kzt: null,
    min_rooms: null,
    max_rooms: null,
    published_range: null,
    rental_term: "long",
    payment_period: "monthly",
    owner_only: false,
    active: true,
  };
}

function itemSources(item: Listing): string[] {
  if (Array.isArray(item?.matched_sources) && item.matched_sources.length) {
    return item.matched_sources.filter(Boolean);
  }
  return item?.source ? [item.source] : [];
}

function applyFilters(
  allListings: Listing[],
  allAlerts: Listing[],
  source: string,
  lane: ResultLane,
): { listings: Listing[]; alerts: Listing[] } {
  const matchesSource = (item: Listing) =>
    source === "all" || itemSources(item).includes(source);
  const matchesLane = (item: Listing) => {
    if (!lane || lane === "all") return true;
    if (lane === "owner_like") return Boolean(item.owner_candidate);
    if (lane === "review") return !item.owner_candidate;
    return true;
  };
  return {
    listings: allListings.filter((l) => matchesSource(l) && matchesLane(l)),
    alerts: allAlerts.filter((a) => matchesSource(a) && matchesLane(a)),
  };
}

function scanLimitForProfile(profile: Profile | null): number {
  const pr = profile?.published_range;
  if (pr === "last_30_days") return 1000;
  if (pr === "last_7_days") return 220;
  if (pr === "last_3_days") return 180;
  if (pr === "today" || pr === "yesterday" || pr === "day_before_yesterday") return 140;
  if (profile?.rental_term === "short") return 180;
  return 120;
}

function getProfilePayload(profile: Profile): Record<string, unknown> {
  return {
    language: profile.language,
    access_mode: profile.access_mode,
    onboarding_state: "ready",
    city: profile.city || null,
    district: profile.district || null,
    rental_term: profile.rental_term,
    payment_period: profile.payment_period,
    min_price_kzt: profile.min_price_kzt || null,
    max_price_kzt: profile.max_price_kzt || null,
    published_range: profile.access_mode === "subscription" ? (profile.published_range || DEFAULT_PAID_PUBLISHED_RANGE) : null,
    owner_only: false,
    min_rooms: profile.min_rooms,
    max_rooms: profile.max_rooms,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const tg = window.Telegram?.WebApp ?? null;
    return {
      tg,
      meta: null,
      profile: null,
      hasPaidAccess: false,
      subscriberKey: resolveSubscriberKey(tg),
      allListings: [],
      allAlerts: [],
      listings: [],
      alerts: [],
      sourceDiagnostics: [],
      source: "all",
      lang: "ru" as Language,
      hasSearched: false,
      activeSection: "home" as ActiveSection,
      activeResultsTab: "listings" as ResultsTab,
      resultLane: "all" as ResultLane,
      badge: "",
      isScanning: false,
    };
  });

  const tr = useCallback(
    (key: string, vars?: Record<string, string>) => t(state.lang, key, vars),
    [state.lang],
  );

  // Init Telegram WebApp
  useEffect(() => {
    if (state.tg) {
      state.tg.ready();
      state.tg.expand();
    }
  }, [state.tg]);

  // Load meta — fallback to local data if backend is unavailable
  useEffect(() => {
    api<Meta>("/api/v1/meta")
      .then((meta) => setState((s) => ({ ...s, meta })))
      .catch((err) => {
        console.warn("[Kaza] Backend unavailable, using fallback meta:", err.message);
        setState((s) => ({ ...s, meta: FALLBACK_META }));
      });
  }, []);

  // Load profile
  useEffect(() => {
    if (!state.meta) return;
    const key = state.subscriberKey;
    if (!key) {
      setState((s) => ({
        ...s,
        profile: createLocalProfile(),
        hasPaidAccess: false,
        badge: tr("connected"),
      }));
      return;
    }
    localStorage.setItem("kaza-miniapp-subscriber-key", key);
    api<ProfileResponse>(`/api/v1/profiles/${encodeURIComponent(key)}`)
      .then((data) => {
        const profile = { ...data.profile, owner_only: false };
        if (profile.access_mode === "subscription" && !profile.published_range) {
          profile.published_range = DEFAULT_PAID_PUBLISHED_RANGE;
        }
        setState((s) => ({
          ...s,
          profile,
          hasPaidAccess: data.has_paid_access,
          lang: (profile.language as Language) || s.lang,
          badge: tr("connected"),
        }));
      })
      .catch((err) => {
        console.warn("[Kaza] Profile load failed, using local profile:", err.message);
        setState((s) => ({
          ...s,
          profile: createLocalProfile(),
          hasPaidAccess: false,
          badge: tr("connected"),
        }));
      });
  }, [state.meta, state.subscriberKey]);

  const setLang = useCallback((lang: Language) => {
    setState((s) => {
      const profile = s.profile ? { ...s.profile, language: lang } : s.profile;
      return { ...s, lang, profile };
    });
  }, []);

  const setActiveSection = useCallback((section: ActiveSection) => {
    setState((s) => {
      if (section === "results" && !s.hasSearched) return s;
      return { ...s, activeSection: section };
    });
  }, []);

  const setActiveResultsTab = useCallback((tab: ResultsTab) => {
    setState((s) => ({ ...s, activeResultsTab: tab }));
  }, []);

  const setResultLane = useCallback((lane: ResultLane) => {
    setState((s) => {
      const newLane = s.resultLane === lane ? ("" as ResultLane) : lane;
      const { listings, alerts } = applyFilters(s.allListings, s.allAlerts, s.source, newLane);
      return { ...s, resultLane: newLane, listings, alerts, activeResultsTab: "listings" };
    });
  }, []);

  const setSource = useCallback((source: string) => {
    setState((s) => {
      const { listings, alerts } = applyFilters(s.allListings, s.allAlerts, source, s.resultLane);
      return { ...s, source, listings, alerts };
    });
  }, []);

  const updateProfile = useCallback((updates: Partial<Profile>) => {
    setState((s) => {
      if (!s.profile) return s;
      return { ...s, profile: { ...s.profile, ...updates } };
    });
  }, []);

  const chooseIntroMode = useCallback(async (mode: "subscription" | "trial") => {
    setState((s) => {
      if (!s.profile) return s;
      const profile = { ...s.profile, access_mode: mode };
      if (mode === "subscription" && !profile.published_range) {
        profile.published_range = DEFAULT_PAID_PUBLISHED_RANGE;
      }
      return { ...s, profile, activeSection: "filter" as ActiveSection };
    });

    const key = state.subscriberKey;
    if (key) {
      try {
        const currentProfile = state.profile;
        if (currentProfile) {
          const payload = getProfilePayload({ ...currentProfile, access_mode: mode });
          const data = await api<ProfileResponse>(
            `/api/v1/profiles/${encodeURIComponent(key)}`,
            { method: "PUT", body: JSON.stringify(payload) },
          );
          setState((s) => ({
            ...s,
            profile: { ...data.profile, owner_only: false },
            hasPaidAccess: data.has_paid_access,
          }));
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [state.subscriberKey, state.profile]);

  const connectSubscriber = useCallback(async (key: string) => {
    setState((s) => ({ ...s, subscriberKey: key }));
  }, []);

  const runScan = useCallback(async () => {
    if (!state.profile) return;
    setState((s) => ({ ...s, isScanning: true, badge: tr("scanning") }));

    try {
      const key = state.subscriberKey;
      const limit = scanLimitForProfile(state.profile);
      const source = state.source;
      let payload: ScanResponse;

      if (key) {
        // Save profile first
        const profilePayload = getProfilePayload(state.profile);
        await api<ProfileResponse>(
          `/api/v1/profiles/${encodeURIComponent(key)}`,
          { method: "PUT", body: JSON.stringify(profilePayload) },
        );
        payload = await api<ScanResponse>(
          `/api/v1/profiles/${encodeURIComponent(key)}/scan?source=${encodeURIComponent(source)}&limit=${limit}`,
          { method: "POST" },
        );
      } else {
        payload = await api<ScanResponse>("/api/v1/search", {
          method: "POST",
          body: JSON.stringify({
            ...getProfilePayload(state.profile),
            source,
            limit,
          }),
        });
      }

      const defaultLane: ResultLane = state.profile.access_mode === "subscription" ? "" : "all";
      const { listings, alerts } = applyFilters(
        payload.listings || [],
        payload.alerts || [],
        source,
        defaultLane,
      );

      setState((s) => ({
        ...s,
        allListings: payload.listings || [],
        allAlerts: payload.alerts || [],
        listings,
        alerts,
        sourceDiagnostics: payload.source_diagnostics || [],
        resultLane: defaultLane,
        hasSearched: true,
        activeSection: "results" as ActiveSection,
        badge: tr("scanReady", { count: String(payload.count || 0) }),
        isScanning: false,
      }));

      state.tg?.HapticFeedback?.impactOccurred("light");
    } catch (e: unknown) {
      const err = e as Error;
      const isBackendDown = err.message?.includes("Backend unavailable") || err.message?.includes("Failed to fetch");
      console.warn("[Kaza] Scan failed:", err.message);
      setState((s) => ({
        ...s,
        badge: isBackendDown ? tr("backendUnavailable") : tr("loadError"),
        isScanning: false,
      }));
      // Show alert in Telegram or browser
      const alertMsg = isBackendDown ? tr("backendUnavailableAlert") : tr("loadErrorAlert");
      if (state.tg?.showAlert) {
        state.tg.showAlert(alertMsg);
      }
    }
  }, [state.profile, state.subscriberKey, state.source, state.tg, tr]);

  const value: AppContextValue = {
    ...state,
    t: tr,
    setLang,
    setActiveSection,
    setActiveResultsTab,
    setResultLane,
    setSource,
    chooseIntroMode,
    connectSubscriber,
    updateProfile,
    runScan,
    roomOptions: ROOM_OPTIONS,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
