import { useMemo } from "react";
import { motion } from "framer-motion";
import { Shield, AlertTriangle, LayoutGrid } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { formatPrice } from "@/lib/i18n";
import type { Listing, ResultLane } from "@/lib/types";

const OWNER_SIGNAL_PATTERNS = [
  { label: "хозяин", regex: /\bхозя(?:ин|йка)\b/i },
  { label: "частное лицо", regex: /частн(?:ое|ый)\s+лицо/i },
  { label: "без посредников", regex: /без\s+посредник/i },
  { label: "от хозяина", regex: /от\s+хозяина/i },
];
const REVIEW_SIGNAL_PATTERNS = [
  { label: "агентство", regex: /агентств/i },
  { label: "комиссия", regex: /комисси/i },
  { label: "риелтор", regex: /ри[еэ]лтор/i },
  { label: "агент", regex: /\bагент\b/i },
];

function listingSearchText(item: Listing): string {
  return [item?.title, item?.listing_title, item?.description, item?.source_account_role, item?.source_account_name]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function collectSignals(items: Listing[], patterns: typeof OWNER_SIGNAL_PATTERNS): string[] {
  const counts = new Map<string, number>();
  items.forEach((item) => {
    const text = listingSearchText(item);
    patterns.forEach((p) => {
      if (p.regex.test(text)) counts.set(p.label, (counts.get(p.label) || 0) + 1);
    });
  });
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([label]) => label);
}

function itemSources(item: Listing): string[] {
  if (Array.isArray(item?.matched_sources) && item.matched_sources.length) return item.matched_sources.filter(Boolean);
  return item?.source ? [item.source] : [];
}

function laneSources(items: Listing[]): string[] {
  return Array.from(new Set(items.flatMap((i) => itemSources(i).map((s) => s.toUpperCase())).filter(Boolean))).slice(0, 3);
}

function lanePreviewImages(items: Listing[]): string[] {
  return Array.from(
    new Set(
      items
        .map((i) => i.image_url || (Array.isArray(i.media) && i.media[0]?.media_url) || "")
        .filter(Boolean),
    ),
  ).slice(0, 3);
}

const spring = { type: "spring" as const, stiffness: 250, damping: 25 };

export default function OwnerLanes() {
  const { t, profile, allListings, source, resultLane, setResultLane, hasSearched } = useApp();

  const isPaid = profile?.access_mode === "subscription";

  const lanes = useMemo(() => {
    if (!hasSearched || !isPaid) return [];

    const matchesSource = (item: Listing) =>
      source === "all" || itemSources(item).includes(source);
    const scoped = allListings.filter(matchesSource);
    const ownerItems = scoped.filter((i) => i.owner_candidate);
    const reviewItems = scoped.filter((i) => !i.owner_candidate);

    const filterSummary = (() => {
      const parts: string[] = [];
      if (profile?.city) parts.push(profile.city);
      if (profile?.district) parts.push(profile.district);
      if (profile?.min_price_kzt || profile?.max_price_kzt) {
        const from = profile.min_price_kzt ? formatPrice(profile.min_price_kzt) : "";
        const to = profile.max_price_kzt ? formatPrice(profile.max_price_kzt) : "";
        if (from && to) parts.push(`${from} – ${to}`);
        else if (from) parts.push(`от ${from}`);
        else if (to) parts.push(`до ${to}`);
      }
      return parts.length ? parts.join(" · ") : t("ownerLaneFilterEmpty");
    })();

    return [
      {
        value: "all" as ResultLane,
        icon: LayoutGrid,
        eyebrow: t("ownerLaneAllEyebrow"),
        title: t("ownerLaneAllTitle"),
        description: t("ownerLaneAllDescription"),
        count: scoped.length,
        images: lanePreviewImages(scoped),
        meta: t("ownerLaneFilterSummary", { summary: filterSummary }),
        sources: laneSources(scoped),
      },
      {
        value: "owner_like" as ResultLane,
        icon: Shield,
        eyebrow: t("ownerLaneOwnerEyebrow"),
        title: t("ownerLaneOwnerTitle"),
        description: t("ownerLaneOwnerDescription"),
        count: ownerItems.length,
        images: lanePreviewImages(ownerItems),
        meta: t("ownerLaneSignals", {
          signals: (collectSignals(ownerItems, OWNER_SIGNAL_PATTERNS).length
            ? collectSignals(ownerItems, OWNER_SIGNAL_PATTERNS)
            : [t("ownerLaneNoSignals")]
          ).join(", "),
        }),
        sources: laneSources(ownerItems),
      },
      {
        value: "review" as ResultLane,
        icon: AlertTriangle,
        eyebrow: t("ownerLaneReviewEyebrow"),
        title: t("ownerLaneReviewTitle"),
        description: t("ownerLaneReviewDescription"),
        count: reviewItems.length,
        images: lanePreviewImages(reviewItems),
        meta: t("ownerLaneSignals", {
          signals: (collectSignals(reviewItems, REVIEW_SIGNAL_PATTERNS).length
            ? collectSignals(reviewItems, REVIEW_SIGNAL_PATTERNS)
            : [t("ownerLaneNoSignals")]
          ).join(", "),
        }),
        sources: laneSources(reviewItems),
      },
    ];
  }, [hasSearched, isPaid, allListings, source, profile, t]);

  if (!lanes.length) return null;

  return (
    <div className="grid gap-3">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-amber-400/80">{t("ownerLanesLabel")}</p>
        <p className="mt-1 text-xs text-[oklch(0.5_0.015_260)]">{t("ownerLanesHint")}</p>
      </div>
      <div className="grid gap-3">
        {lanes.map((lane, i) => {
          const isActive = resultLane === lane.value;
          const Icon = lane.icon;
          return (
            <motion.button
              key={lane.value}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...spring, delay: i * 0.08 }}
              whileTap={{ scale: 0.98 }}
              disabled={lane.count === 0}
              onClick={() => setResultLane(lane.value)}
              className={`glass-panel text-left p-4 transition-all duration-300 ${
                isActive
                  ? "ring-2 ring-[oklch(0.82_0.16_75/50%)] shadow-[0_0_30px_oklch(0.82_0.16_75/12%)]"
                  : ""
              } ${lane.count === 0 ? "opacity-40" : ""}`}
            >
              <div className="relative z-10 grid gap-2.5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-xl ${
                      lane.value === "owner_like"
                        ? "bg-[oklch(0.78_0.14_160/12%)] text-[oklch(0.85_0.14_160)]"
                        : lane.value === "review"
                          ? "bg-[oklch(0.82_0.16_75/12%)] text-[oklch(0.88_0.14_75)]"
                          : "bg-[oklch(0.7_0.15_260/12%)] text-[oklch(0.8_0.12_260)]"
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-amber-400/70">{lane.eyebrow}</p>
                      <h3 className="font-bold text-sm">{lane.title}</h3>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[oklch(1_0_0/6%)] text-xs font-mono text-[oklch(0.7_0.015_260)]">
                    {t("ownerLaneCount", { count: String(lane.count) })}
                  </span>
                </div>

                {/* Preview images */}
                {lane.images.length > 0 && (
                  <div className="flex gap-1.5 overflow-hidden rounded-xl h-16">
                    {lane.images.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt=""
                        className="h-full flex-1 object-cover rounded-lg"
                        loading="lazy"
                      />
                    ))}
                  </div>
                )}

                <p className="text-xs text-[oklch(0.55_0.015_260)] leading-relaxed">{lane.description}</p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[oklch(0.5_0.015_260)]">{lane.meta}</span>
                  <span className={`text-xs font-semibold ${
                    isActive ? "text-[oklch(0.82_0.16_75)]" : "text-[oklch(0.6_0.015_260)]"
                  }`}>
                    {isActive ? t("ownerLaneOpened") : t("ownerLaneOpen")}
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
