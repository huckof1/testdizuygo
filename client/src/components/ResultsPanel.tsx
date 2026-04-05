import { useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Inbox, Filter, Activity } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import ListingCard from "./ListingCard";
import OwnerLanes from "./OwnerLanes";
import SourceDiagnostics from "./SourceDiagnostics";

const spring = { type: "spring" as const, stiffness: 250, damping: 25 };

export default function ResultsPanel() {
  const {
    t, meta, profile, listings, alerts, source, setSource,
    activeResultsTab, setActiveResultsTab, resultLane, hasSearched, badge,
    isScanning, setActiveSection,
  } = useApp();

  const isPaid = profile?.access_mode === "subscription";
  const showLanes = isPaid && hasSearched;
  const showLanePickPrompt = showLanes && !resultLane;
  const currentItems = activeResultsTab === "alerts" ? alerts : listings;

  const handleGoFilter = useCallback(() => setActiveSection("filter"), [setActiveSection]);

  // Empty state — no search yet
  if (!hasSearched) {
    return (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative flex flex-col items-center justify-center min-h-[60dvh] px-6 py-12"
      >
        <div className="floating-orb floating-orb-2" style={{ opacity: 0.3 }} />
        <motion.div
          initial={{ y: 30, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={spring}
          className="glass-panel-strong p-10 text-center max-w-[340px] relative z-10"
        >
          <div className="relative z-10 flex flex-col items-center gap-5">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="w-16 h-16 rounded-2xl bg-[oklch(0.82_0.16_75/10%)] border border-[oklch(0.82_0.16_75/20%)] flex items-center justify-center"
            >
              <Search className="w-7 h-7 text-[oklch(0.82_0.16_75)]" />
            </motion.div>
            <div>
              <h3 className="text-lg font-bold">{t("emptyTitle")}</h3>
              <p className="mt-2 text-sm text-[oklch(0.55_0.015_260)] leading-relaxed">{t("emptySubtitle")}</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleGoFilter}
              className="btn-primary px-8 py-3 text-sm rounded-2xl"
            >
              <Filter className="w-4 h-4" />
              {t("goToFilter")}
            </motion.button>
          </div>
        </motion.div>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="relative pb-32"
    >
      <div className="floating-orb floating-orb-1" style={{ opacity: 0.3 }} />

      {/* Header */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ...spring, delay: 0.1 }}
        className="px-5 pt-8 pb-4 relative z-10"
      >
        <p className="eyebrow">{t("resultsKicker")}</p>
        <h2 className="mt-2 text-[28px] font-extrabold tracking-[-0.03em] leading-tight">
          {t("resultsTitle")}
        </h2>
        {badge && (
          <p className="mt-1 text-sm text-[oklch(0.55_0.015_260)] font-mono">{badge}</p>
        )}
      </motion.div>

      {/* Source filter */}
      {meta && (
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ ...spring, delay: 0.15 }}
          className="px-5 mb-5 relative z-10"
        >
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            <motion.button
              whileTap={{ scale: 0.93 }}
              onClick={() => setSource("all")}
              className={`chip flex-shrink-0 ${source === "all" ? "active" : ""}`}
            >
              {t("allSources")}
            </motion.button>
            {meta.sources.map((s) => (
              <motion.button
                key={s}
                whileTap={{ scale: 0.93 }}
                onClick={() => setSource(s)}
                className={`chip flex-shrink-0 ${source === s ? "active" : ""}`}
              >
                {s.toUpperCase()}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Owner lanes */}
      {showLanes && (
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ ...spring, delay: 0.2 }}
          className="px-5 mb-4 relative z-10"
        >
          <OwnerLanes />
        </motion.div>
      )}

      {/* Tabs */}
      <motion.div
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ...spring, delay: 0.25 }}
        className="px-5 mb-5 relative z-10"
      >
        <div className="pill-toggle">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveResultsTab("listings")}
            className={`pill-toggle-item ${activeResultsTab === "listings" ? "active" : ""}`}
          >
            {t("tabListings")}
            {listings.length > 0 && <span className="ml-1 text-xs opacity-70">({listings.length})</span>}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveResultsTab("alerts")}
            className={`pill-toggle-item ${activeResultsTab === "alerts" ? "active" : ""}`}
          >
            {t("tabAlerts")}
            {alerts.length > 0 && <span className="ml-1 text-xs opacity-70">({alerts.length})</span>}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveResultsTab("diagnostics")}
            className={`pill-toggle-item ${activeResultsTab === "diagnostics" ? "active" : ""}`}
          >
            <Activity className="w-3.5 h-3.5 inline mr-1" />
            {t("tabDiagnostics")}
          </motion.button>
        </div>
      </motion.div>

      {/* Lane pick prompt */}
      {showLanePickPrompt && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="px-5 py-8 text-center relative z-10"
        >
          <p className="text-sm text-[oklch(0.5_0.015_260)]">{t("ownerLanePickPrompt")}</p>
        </motion.div>
      )}

      {/* Content */}
      {!showLanePickPrompt && (
        <div className="px-5 relative z-10">
          <AnimatePresence mode="wait">
            {activeResultsTab === "diagnostics" ? (
              <motion.div
                key="diagnostics"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={spring}
              >
                <SourceDiagnostics />
              </motion.div>
            ) : (
              <motion.div
                key={activeResultsTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={spring}
                className="flex flex-col gap-5"
              >
                {currentItems.length === 0 ? (
                  <EmptyList message={t("emptyState")} />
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
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Scanning overlay */}
      <AnimatePresence>
        {isScanning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center"
          >
            <div className="absolute inset-0 bg-[oklch(0.04_0.02_260/70%)] backdrop-blur-xl" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={spring}
              className="glass-panel-strong p-8 text-center relative z-10"
            >
              <div className="relative z-10 flex flex-col items-center gap-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-12 h-12 rounded-full border-2 border-[oklch(1_0_0/10%)] border-t-[oklch(0.82_0.16_75)]"
                />
                <p className="text-sm font-semibold text-[oklch(0.7_0.015_260)]">{t("scanning")}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function EmptyList({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-10 text-center"
    >
      <div className="relative z-10 flex flex-col items-center gap-4">
        <Inbox className="w-10 h-10 text-[oklch(0.35_0.01_260)]" />
        <p className="text-sm text-[oklch(0.5_0.015_260)]">{message}</p>
      </div>
    </motion.div>
  );
}
