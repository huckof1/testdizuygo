import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, MapPin, ChevronDown } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useState, useMemo, useCallback, useEffect } from "react";

/*
 * FilterPanel — Accordion-style collapsible sections
 * - Each section expands on click
 * - Shows only entered data when collapsed
 * - Compact mobile-first design
 * - Local state for smooth input without lag
 */

const RENTAL_TERM_OPTIONS = [
  { value: "long", labelKey: "rentalLong" },
  { value: "short", labelKey: "rentalShort" },
];

const PAYMENT_PERIOD_OPTIONS = [
  { value: "monthly", labelKey: "paymentMonthly" },
  { value: "daily", labelKey: "paymentDaily" },
  { value: "hourly", labelKey: "paymentHourly" },
];

const PUBLISHED_RANGE_OPTIONS = [
  { value: "last_30_days", labelKey: "publishedLast30Days" },
  { value: "today", labelKey: "publishedToday" },
  { value: "yesterday", labelKey: "publishedYesterday" },
  { value: "day_before_yesterday", labelKey: "publishedDayBeforeYesterday" },
  { value: "last_3_days", labelKey: "publishedLast3Days" },
  { value: "last_7_days", labelKey: "publishedLast7Days" },
];

function budgetConfigForPeriod(paymentPeriod: string) {
  if (paymentPeriod === "hourly") {
    return { step: "100", fromPresets: [3000, 5000, 7000, 10000], toPresets: [5000, 8000, 12000, 15000] };
  }
  if (paymentPeriod === "daily") {
    return { step: "500", fromPresets: [5000, 10000, 15000, 20000], toPresets: [10000, 20000, 30000, 50000] };
  }
  return { step: "1000", fromPresets: [50000, 100000, 150000, 200000], toPresets: [150000, 250000, 350000, 500000] };
}

function formatPreset(value: number): string {
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return String(value);
}

const spring = { type: "spring" as const, stiffness: 250, damping: 25 };

export default function FilterPanel() {
  const { t, meta, profile, updateProfile, runScan, isScanning, roomOptions } = useApp();
  const [expandedSection, setExpandedSection] = useState<string | null>("city");
  
  // Local state for smooth input without lag
  const [localCity, setLocalCity] = useState(profile?.city || "");
  const [localDistrict, setLocalDistrict] = useState(profile?.district || "");
  const [localMinPrice, setLocalMinPrice] = useState(profile?.min_price_kzt?.toString() || "");
  const [localMaxPrice, setLocalMaxPrice] = useState(profile?.max_price_kzt?.toString() || "");
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);

  const isPaid = profile?.access_mode === "subscription";

  // Sync local state with profile when profile changes
  useEffect(() => {
    if (profile) {
      setLocalCity(profile.city || "");
      setLocalDistrict(profile.district || "");
      setLocalMinPrice(profile.min_price_kzt?.toString() || "");
      setLocalMaxPrice(profile.max_price_kzt?.toString() || "");
    }
  }, [profile?.city, profile?.district, profile?.min_price_kzt, profile?.max_price_kzt]);

  const paymentOptions = useMemo(() => {
    if (profile?.rental_term === "short") return PAYMENT_PERIOD_OPTIONS.filter((o) => o.value !== "monthly");
    return PAYMENT_PERIOD_OPTIONS.filter((o) => o.value === "monthly");
  }, [profile?.rental_term]);

  const budgetConfig = useMemo(
    () => budgetConfigForPeriod(profile?.payment_period || "monthly"),
    [profile?.payment_period],
  );

  const citySuggestions = useMemo(() => {
    if (!meta) return [];
    const q = localCity.trim().toLowerCase();
    if (!q) return meta.popular_cities || meta.cities.slice(0, 15);
    return meta.cities.filter((c) =>
      [c.code, c.labels.ru, c.labels.kk, c.labels.en].join(" ").toLowerCase().includes(q),
    ).slice(0, 15);
  }, [meta, localCity]);

  const currentRoomValue = useMemo(() => {
    if (!profile) return "any";
    const match = roomOptions.find((o) => o.min === profile.min_rooms && o.max === profile.max_rooms);
    return match?.value ?? "any";
  }, [profile, roomOptions]);

  const handleRoomChange = useCallback((value: string) => {
    const opt = roomOptions.find((o) => o.value === value);
    if (opt) updateProfile({ min_rooms: opt.min, max_rooms: opt.max });
  }, [roomOptions, updateProfile]);

  const handleRentalTermChange = useCallback((value: string) => {
    const updates: Record<string, unknown> = { rental_term: value };
    updates.payment_period = value === "short" ? "daily" : "monthly";
    updateProfile(updates as Partial<typeof profile & object>);
  }, [updateProfile]);

  const handleCityChange = (value: string) => {
    setLocalCity(value);
    setShowCitySuggestions(true);
    updateProfile({ city: value });
  };

  const handleDistrictChange = (value: string) => {
    setLocalDistrict(value);
    updateProfile({ district: value });
  };

  const handleMinPriceChange = (value: string) => {
    setLocalMinPrice(value);
    updateProfile({ min_price_kzt: value ? Number(value) : null });
  };

  const handleMaxPriceChange = (value: string) => {
    setLocalMaxPrice(value);
    updateProfile({ max_price_kzt: value ? Number(value) : null });
  };

  if (!profile || !meta) return null;

  const AccordionSection = ({ id, title, children, summary }: { id: string; title: string; children: React.ReactNode; summary?: string }) => {
    const isExpanded = expandedSection === id;
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring, delay: 0.05 }}
        className="glass-panel overflow-hidden"
      >
        <motion.button
          onClick={() => setExpandedSection(isExpanded ? null : id)}
          className="w-full p-3.5 flex items-center justify-between hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-2 text-left">
            <span className="text-sm font-semibold text-cyan-400">{title}</span>
            {summary && !isExpanded && <span className="text-xs text-white/60">{summary}</span>}
          </div>
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          </motion.div>
        </motion.button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-white/10"
            >
              <div className="p-3.5 flex flex-col gap-2.5">
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="relative pb-24 px-4 h-[100dvh] flex flex-col"
    >
      {/* Header */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ...spring, delay: 0.1 }}
        className="pt-4 pb-3 relative z-10"
      >
        <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-cyan-400/80">{t("filterKicker")}</p>
        <h2 className="mt-1 text-[22px] font-extrabold tracking-[-0.03em] leading-tight text-cyan-400">
          {t("filterTitle")}
        </h2>
      </motion.div>

      <div className="relative z-10 flex flex-col gap-2 flex-1 overflow-y-auto scrollbar-none">
        {/* City */}
        <AccordionSection
          id="city"
          title={t("cityField")}
          summary={profile.city ? `${profile.city}${profile.district ? `, ${profile.district}` : ""}` : undefined}
        >
          <div className="flex flex-col gap-2">
            <div className="relative">
              <input
                type="text"
                className="glass-input w-full text-sm"
                placeholder={t("cityPlaceholder")}
                value={localCity}
                onChange={(e) => handleCityChange(e.target.value)}
                onFocus={() => setShowCitySuggestions(true)}
                autoComplete="off"
              />

              <AnimatePresence>
                {showCitySuggestions && citySuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={spring}
                    className="absolute top-full left-0 right-0 mt-2 z-50 glass-panel p-2 max-h-[280px] overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-400/30 scrollbar-track-transparent rounded-lg border border-cyan-400/10"
                  >
                    {citySuggestions.map((city) => {
                      const label = city.labels.ru || city.labels.en || city.code;
                      return (
                        <motion.button
                          key={city.code}
                          whileTap={{ scale: 0.97 }}
                          className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-cyan-100 hover:bg-cyan-400/10 transition-colors duration-200"
                          onClick={() => { 
                            setLocalCity(label); 
                            updateProfile({ city: label }); 
                            setShowCitySuggestions(false); 
                          }}
                        >
                          {label}
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <input
              type="text"
              className="glass-input w-full text-sm"
              placeholder={t("districtPlaceholder")}
              value={localDistrict}
              onChange={(e) => handleDistrictChange(e.target.value)}
              autoComplete="off"
            />
          </div>
        </AccordionSection>

        {/* Rental term + Payment period */}
        <AccordionSection
          id="rental"
          title={t("rentalTermField")}
          summary={`${t(profile.rental_term === "short" ? "rentalShort" : "rentalLong")} • ${t(profile.payment_period === "monthly" ? "paymentMonthly" : profile.payment_period === "daily" ? "paymentDaily" : "paymentHourly")}`}
        >
          <div className="flex flex-col gap-2.5">
            <div className="flex gap-2">
              {RENTAL_TERM_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileTap={{ scale: 0.93 }}
                  whileHover={{ scale: 1.04 }}
                  onClick={() => handleRentalTermChange(opt.value)}
                  className={`glass-chip flex-1 justify-center py-2 font-semibold text-xs ${profile.rental_term === opt.value ? "active" : ""}`}
                >
                  {t(opt.labelKey)}
                </motion.button>
              ))}
            </div>

            <div className="flex gap-2">
              {paymentOptions.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileTap={{ scale: 0.93 }}
                  whileHover={{ scale: 1.04 }}
                  onClick={() => updateProfile({ payment_period: opt.value })}
                  className={`glass-chip flex-1 justify-center py-2 font-semibold text-xs ${profile.payment_period === opt.value ? "active" : ""}`}
                >
                  {t(opt.labelKey)}
                </motion.button>
              ))}
            </div>
          </div>
        </AccordionSection>

        {/* Price range */}
        <AccordionSection
          id="price"
          title={t("priceFromField")}
          summary={`${localMinPrice ? formatPreset(Number(localMinPrice)) : "—"} — ${localMaxPrice ? formatPreset(Number(localMaxPrice)) : "—"}`}
        >
          <div className="flex gap-2">
            <div className="flex-1 flex flex-col gap-1.5">
              <input
                type="number"
                className="glass-input font-mono text-xs"
                step={budgetConfig.step}
                placeholder={t("priceFromField")}
                value={localMinPrice}
                onChange={(e) => handleMinPriceChange(e.target.value)}
                autoComplete="off"
              />
              <div className="flex flex-wrap gap-1">
                {budgetConfig.fromPresets.map((v) => (
                  <motion.button
                    key={v}
                    whileTap={{ scale: 0.93 }}
                    className={`glass-chip text-xs font-mono py-1.5 px-2 ${profile.min_price_kzt === v ? "active" : ""}`}
                    onClick={() => { setLocalMinPrice(v.toString()); updateProfile({ min_price_kzt: v }); }}
                  >
                    {formatPreset(v)}
                  </motion.button>
                ))}
              </div>
            </div>
            <div className="flex-1 flex flex-col gap-1.5">
              <input
                type="number"
                className="glass-input font-mono text-xs"
                step={budgetConfig.step}
                placeholder={t("priceToField")}
                value={localMaxPrice}
                onChange={(e) => handleMaxPriceChange(e.target.value)}
                autoComplete="off"
              />
              <div className="flex flex-wrap gap-1">
                {budgetConfig.toPresets.map((v) => (
                  <motion.button
                    key={v}
                    whileTap={{ scale: 0.93 }}
                    className={`glass-chip text-xs font-mono py-1.5 px-2 ${profile.max_price_kzt === v ? "active" : ""}`}
                    onClick={() => { setLocalMaxPrice(v.toString()); updateProfile({ max_price_kzt: v }); }}
                  >
                    {formatPreset(v)}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </AccordionSection>

        {/* Freshness (paid only) */}
        {isPaid && (
          <AccordionSection
            id="freshness"
            title={t("freshnessField")}
            summary={profile.published_range ? t(PUBLISHED_RANGE_OPTIONS.find(o => o.value === profile.published_range)?.labelKey || "publishedAny") : undefined}
          >
            <div className="flex flex-wrap gap-1.5">
              {PUBLISHED_RANGE_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => updateProfile({ published_range: opt.value })}
                  className={`glass-chip text-xs py-1.5 px-2 ${profile.published_range === opt.value ? "active" : ""}`}
                >
                  {t(opt.labelKey)}
                </motion.button>
              ))}
            </div>
          </AccordionSection>
        )}

        {/* Rooms */}
        <AccordionSection
          id="rooms"
          title={t("roomsField")}
          summary={`${roomOptions.find(o => o.value === currentRoomValue)?.labelKey ? t(roomOptions.find(o => o.value === currentRoomValue)!.labelKey) : t("anyRooms")}`}
        >
          <div className="grid grid-cols-3 gap-2">
            {roomOptions.map((opt) => (
              <motion.button
                key={opt.value}
                whileTap={{ scale: 0.93 }}
                whileHover={{ scale: 1.05, y: -2 }}
                onClick={() => handleRoomChange(opt.value)}
                className={`glass-chip justify-center py-2 font-semibold text-xs transition-all duration-300 ${
                  currentRoomValue === opt.value
                    ? "active bg-gradient-to-r from-cyan-500 to-cyan-400 text-gray-900 shadow-lg shadow-cyan-500/40"
                    : "hover:bg-white/15 hover:border-cyan-400/50"
                }`}
                style={{
                  background:
                    currentRoomValue === opt.value
                      ? "linear-gradient(135deg, #00d9ff 0%, #00b8d4 100%)"
                      : undefined,
                }}
              >
                {t(opt.labelKey)}
              </motion.button>
            ))}
          </div>
        </AccordionSection>

        {/* Scan button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ ...spring, delay: 0.35 }}
          className="mt-auto pt-2"
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={runScan}
            disabled={isScanning}
            className="glass-btn glass-btn-primary w-full flex items-center justify-center gap-2 min-h-[48px] text-sm relative overflow-hidden"
          >
            {/* Shimmer sweep */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.2) 50%, transparent 60%)",
              }}
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }}
            />
            {isScanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin relative z-10" />
                <span className="relative z-10">{t("scanning")}</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{t("scan")}</span>
              </>
            )}
          </motion.button>
        </motion.div>
      </div>
    </motion.section>
  );
}
