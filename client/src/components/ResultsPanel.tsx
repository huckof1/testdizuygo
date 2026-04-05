import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import ListingCard from "./ListingCard";
import OwnerLanes from "./OwnerLanes";
import SourceDiagnostics from "./SourceDiagnostics";

const EMPTY_STATE_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663516315859/MsB4vnYZB8dPbkgSd4z9BD/empty-state-n7nyywgmf7duSCLtmueHTp.webp";

export default function ResultsPanel() {
  const {
    t, meta, profile, listings, alerts, source, setSource,
    activeResultsTab, setActiveResultsTab, resultLane, hasSearched, badge,
  } = useApp();

  const isPaid = profile?.access_mode === "subscription";
  const showLanes = isPaid && hasSearched;
  const showLanePickPrompt = showLanes && !resultLane;
  const currentItems = activeResultsTab === "alerts" ? alerts : listings;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="pb-28"
    >
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <p className="eyebrow">{t("resultsKicker")}</p>
        <h2 className="mt-1 text-2xl font-bold">{t("resultsTitle")}</h2>
        {badge && (
          <p className="mt-1 text-sm text-[oklch(0.6_0.02_250)] font-mono">{badge}</p>
        )}
      </div>

      {/* Source filter */}
      {meta && (
        <div className="px-5 mb-4">
          <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
            <button
              onClick={() => setSource("all")}
              className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                source === "all"
                  ? "bg-[oklch(0.82_0.16_75)] text-[oklch(0.18_0.04_60)] shadow-lg shadow-[oklch(0.82_0.16_75/20%)]"
                  : "bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/9%)] text-[oklch(0.6_0.02_250)]"
              }`}
            >
              {t("allSources")}
            </button>
            {meta.sources.map((s) => (
              <button
                key={s}
                onClick={() => setSource(s)}
                className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  source === s
                    ? "bg-[oklch(0.82_0.16_75)] text-[oklch(0.18_0.04_60)] shadow-lg shadow-[oklch(0.82_0.16_75/20%)]"
                    : "bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/9%)] text-[oklch(0.6_0.02_250)]"
                }`}
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Owner lanes */}
      {showLanes && <OwnerLanes />}

      {/* Tabs */}
      <div className="px-5 mt-4 mb-3">
        <div className="flex gap-1 p-1 rounded-2xl bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/9%)]">
          <button
            onClick={() => setActiveResultsTab("listings")}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeResultsTab === "listings"
                ? "bg-[oklch(0.82_0.16_75)] text-[oklch(0.18_0.04_60)] shadow-lg shadow-[oklch(0.82_0.16_75/20%)]"
                : "text-[oklch(0.6_0.02_250)]"
            }`}
          >
            {t("tabListings")} ({listings.length})
          </button>
          <button
            onClick={() => setActiveResultsTab("alerts")}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeResultsTab === "alerts"
                ? "bg-[oklch(0.82_0.16_75)] text-[oklch(0.18_0.04_60)] shadow-lg shadow-[oklch(0.82_0.16_75/20%)]"
                : "text-[oklch(0.6_0.02_250)]"
            }`}
          >
            {t("tabAlerts")} ({alerts.length})
          </button>
        </div>
      </div>

      {/* Lane pick prompt */}
      {showLanePickPrompt && (
        <div className="px-5 py-8 text-center">
          <p className="text-sm text-[oklch(0.5_0.02_250)]">{t("ownerLanePickPrompt")}</p>
        </div>
      )}

      {/* Listings */}
      {!showLanePickPrompt && (
        <div className="px-5 grid gap-4">
          {currentItems.length === 0 ? (
            <div className="py-12 flex flex-col items-center gap-4">
              <img
                src={EMPTY_STATE_IMG}
                alt=""
                className="w-40 h-40 object-contain opacity-60"
              />
              <p className="text-sm text-[oklch(0.5_0.02_250)] text-center">{t("emptyState")}</p>
            </div>
          ) : (
            currentItems.map((item, i) => (
              <ListingCard
                key={`${item.source}-${item.source_url}-${i}`}
                item={item}
                isAlert={activeResultsTab === "alerts"}
                index={i}
              />
            ))
          )}
        </div>
      )}

      {/* Source diagnostics */}
      <div className="mt-6">
        <SourceDiagnostics />
      </div>
    </motion.section>
  );
}
