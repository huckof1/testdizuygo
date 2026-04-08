import { Search, Loader2, MapPin, ChevronDown } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/*
 * FilterPanel — Accordion-style collapsible sections with vibrant colors
 * - Each section expands on click with smooth animations
 * - Shows only entered data when collapsed
 * - Compact mobile-first design
 * - Local state for smooth input without lag
 * - Multiple color accents: cyan, purple, pink, orange, green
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

// Color palette for different sections
const SECTION_COLORS = {
  city: { primary: "#00d9ff", secondary: "rgba(0, 217, 255, 0.2)" },      // Cyan
  rental: { primary: "#a855f7", secondary: "rgba(168, 85, 247, 0.2)" },   // Purple
  price: { primary: "#ec4899", secondary: "rgba(236, 72, 153, 0.2)" },    // Pink
  published: { primary: "#f59e0b", secondary: "rgba(245, 158, 11, 0.2)" }, // Orange
  rooms: { primary: "#10b981", secondary: "rgba(16, 185, 129, 0.2)" },    // Green
};

const roomOptions = [
  { min: 0, max: 1, label: "Студия" },
  { min: 1, max: 1, label: "1 комната" },
  { min: 2, max: 2, label: "2 комнаты" },
  { min: 3, max: 3, label: "3 комнаты" },
  { min: 4, max: 4, label: "4 комнаты" },
  { min: 5, max: 100, label: "5+" },
];

export default function FilterPanel() {
  const { profile, updateProfile, meta, t } = useApp();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  
  // Local state for smooth input
  const [localCity, setLocalCity] = useState(profile?.city || "");
  const [localRentalTerm, setLocalRentalTerm] = useState(profile?.rental_term || "long");
  const [localPaymentPeriod, setLocalPaymentPeriod] = useState(profile?.payment_period || "monthly");
  const [localMinPrice, setLocalMinPrice] = useState("");
  const [localMaxPrice, setLocalMaxPrice] = useState("");
  const [localPublishedRange, setLocalPublishedRange] = useState(profile?.published_range || "last_30_days");
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);

  // Sync local state with profile
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localCity !== profile?.city) updateProfile({ city: localCity });
    }, 300);
    return () => clearTimeout(timer);
  }, [localCity, profile?.city, updateProfile]);

  useEffect(() => {
    updateProfile({ rental_term: localRentalTerm });
  }, [localRentalTerm, updateProfile]);

  useEffect(() => {
    updateProfile({ payment_period: localPaymentPeriod });
  }, [localPaymentPeriod, updateProfile]);

  useEffect(() => {
    // Price state is managed locally
  }, []);

  useEffect(() => {
    updateProfile({ published_range: localPublishedRange });
  }, [localPublishedRange, updateProfile]);

  const budgetConfig = useMemo(
    () => budgetConfigForPeriod(profile?.payment_period || "monthly"),
    [profile?.payment_period],
  );

  const citySuggestions = useMemo(() => {
    if (!meta) return [];
    const q = localCity.trim().toLowerCase();
    if (!q) return meta.cities || [];
    return meta.cities.filter((c) =>
      [c.code, c.labels.ru, c.labels.kk, c.labels.en].join(" ").toLowerCase().includes(q),
    );
  }, [meta, localCity]);

  const currentRoomValue = useMemo(() => {
    if (!profile) return "any";
    const match = roomOptions.find((o) => o.min === profile.min_rooms && o.max === profile.max_rooms);
    return match ? `${match.min}-${match.max}` : "any";
  }, [profile]);

  const handleRoomSelect = useCallback(
    (min: number, max: number) => {
      updateProfile({ min_rooms: min, max_rooms: max });
    },
    [updateProfile],
  );

  const AccordionSection = ({ 
    title, 
    section, 
    color, 
    children, 
    summary 
  }: { 
    title: string; 
    section: string; 
    color: { primary: string; secondary: string };
    children: React.ReactNode; 
    summary?: string;
  }) => {
    const isExpanded = expandedSection === section;
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-3"
      >
        <motion.button
          onClick={() => setExpandedSection(isExpanded ? null : section)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full p-3 rounded-xl glass-panel transition-all duration-300"
          style={{
            background: isExpanded ? color.secondary : "rgba(255, 255, 255, 0.08)",
            borderColor: isExpanded ? color.primary : "rgba(255, 255, 255, 0.15)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="text-left">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: color.primary }}>
                {title}
              </p>
              {summary && !isExpanded && (
                <p className="text-xs text-white/60 mt-1">{summary}</p>
              )}
            </div>
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <ChevronDown size={18} style={{ color: color.primary }} />
            </motion.div>
          </div>
        </motion.button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="mt-2 p-4 rounded-xl glass-panel"
              style={{ borderColor: color.primary + "40" }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative h-[100dvh] flex flex-col items-center justify-start px-4 py-6 z-10 pb-24"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="w-full max-w-[420px] mb-6 text-center"
      >
        <h2 className="text-2xl font-black text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 bg-clip-text mb-2">
          {t("filterTitle")}
        </h2>
        <p className="text-xs text-white/50">{t("filterSubtitle")}</p>
      </motion.div>

      {/* Filter sections */}
      <div className="w-full max-w-[420px] space-y-2 overflow-y-auto flex-1 pr-2">
        {/* City Section */}
        <AccordionSection
          title={t("filterCity")}
          section="city"
          color={SECTION_COLORS.city}
          summary={localCity || "Выберите город"}
        >
          <div className="space-y-3">
            <div className="relative">
              <input
                key="city-input"
                type="text"
                value={localCity}
                onChange={(e) => {
                  setLocalCity(e.target.value);
                  setShowCitySuggestions(true);
                }}
                onFocus={() => setShowCitySuggestions(true)}
                placeholder={t("filterCityPlaceholder")}
                autoComplete="off"
                className="glass-input w-full"
                style={{
                  borderColor: SECTION_COLORS.city.primary + "40",
                  "--tw-ring-color": SECTION_COLORS.city.primary + "40",
                } as React.CSSProperties}
              />
              <MapPin size={16} className="absolute right-3 top-3.5" style={{ color: SECTION_COLORS.city.primary }} />

              <AnimatePresence>
                {showCitySuggestions && citySuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={spring}
                    className="absolute top-full left-0 right-0 mt-1 z-50 glass-panel p-1.5 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-400/50 scrollbar-track-transparent rounded-lg"
                  >
                    {citySuggestions.map((city) => {
                      const label = city.labels.ru || city.labels.en || city.code;
                      return (
                        <motion.button
                          key={city.code}
                          whileTap={{ scale: 0.97 }}
                          className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200"
                          style={{
                            color: SECTION_COLORS.city.primary,
                          }}
                          onClick={() => {
                            setLocalCity(label);
                            updateProfile({ city: label });
                            setShowCitySuggestions(false);
                          }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLElement).style.background = SECTION_COLORS.city.secondary;
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.background = "transparent";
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
          </div>
        </AccordionSection>

        {/* Rental Term Section */}
        <AccordionSection
          title={t("filterRentalTerm")}
          section="rental"
          color={SECTION_COLORS.rental}
          summary={localRentalTerm === "long" ? t("rentalLong") : t("rentalShort")}
        >
          <div className="space-y-2">
            {RENTAL_TERM_OPTIONS.map((opt) => (
              <motion.button
                key={opt.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setLocalRentalTerm(opt.value)}
                className="w-full p-2.5 rounded-lg text-xs font-medium transition-all duration-200"
                style={{
                  background: localRentalTerm === opt.value ? SECTION_COLORS.rental.secondary : "rgba(255, 255, 255, 0.05)",
                  color: localRentalTerm === opt.value ? SECTION_COLORS.rental.primary : "#ffffff",
                  borderColor: localRentalTerm === opt.value ? SECTION_COLORS.rental.primary + "40" : "transparent",
                  borderWidth: "1px",
                }}
              >
                {t(opt.labelKey)}
              </motion.button>
            ))}
          </div>
        </AccordionSection>

        {/* Payment Period Section */}
        <AccordionSection
          title={t("filterPaymentPeriod")}
          section="payment"
          color={SECTION_COLORS.price}
          summary={t(`paymentPeriod${localPaymentPeriod.charAt(0).toUpperCase() + localPaymentPeriod.slice(1)}`)}
        >
          <div className="space-y-2">
            {PAYMENT_PERIOD_OPTIONS.map((opt) => (
              <motion.button
                key={opt.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setLocalPaymentPeriod(opt.value)}
                className="w-full p-2.5 rounded-lg text-xs font-medium transition-all duration-200"
                style={{
                  background: localPaymentPeriod === opt.value ? SECTION_COLORS.price.secondary : "rgba(255, 255, 255, 0.05)",
                  color: localPaymentPeriod === opt.value ? SECTION_COLORS.price.primary : "#ffffff",
                  borderColor: localPaymentPeriod === opt.value ? SECTION_COLORS.price.primary + "40" : "transparent",
                  borderWidth: "1px",
                }}
              >
                {t(opt.labelKey)}
              </motion.button>
            ))}
          </div>
        </AccordionSection>

        {/* Price Range Section */}
        <AccordionSection
          title={t("filterPrice")}
          section="price"
          color={SECTION_COLORS.price}
          summary={`${formatPreset(parseInt(localMinPrice) || 0)} - ${formatPreset(parseInt(localMaxPrice) || 0)}`}
        >
          <div className="space-y-3">
            <div>
              <label className="text-xs text-white/60 mb-2 block">{t("filterPriceFrom")}</label>
              <input
                key="price-from"
                type="number"
                value={localMinPrice}
                onChange={(e) => setLocalMinPrice(e.target.value)}
                placeholder="0"
                autoComplete="off"
                className="glass-input w-full text-xs"
                style={{
                  borderColor: SECTION_COLORS.price.primary + "40",
                } as React.CSSProperties}
              />
            </div>
            <div>
              <label className="text-xs text-white/60 mb-2 block">{t("filterPriceTo")}</label>
              <input
                key="price-to"
                type="number"
                value={localMaxPrice}
                onChange={(e) => setLocalMaxPrice(e.target.value)}
                placeholder="0"
                autoComplete="off"
                className="glass-input w-full text-xs"
                style={{
                  borderColor: SECTION_COLORS.price.primary + "40",
                } as React.CSSProperties}
              />
            </div>
          </div>
        </AccordionSection>

        {/* Published Range Section (Premium) */}
        {/* Premium feature: Published Range */}
        <AccordionSection
          title={t("filterPublishedRange")}
          section="published"
          color={SECTION_COLORS.published}
          summary={t(PUBLISHED_RANGE_OPTIONS.find((o) => o.value === localPublishedRange)?.labelKey || "publishedLast30Days")}
        >
            <div className="space-y-2">
              {PUBLISHED_RANGE_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setLocalPublishedRange(opt.value)}
                  className="w-full p-2.5 rounded-lg text-xs font-medium transition-all duration-200"
                  style={{
                    background: localPublishedRange === opt.value ? SECTION_COLORS.published.secondary : "rgba(255, 255, 255, 0.05)",
                    color: localPublishedRange === opt.value ? SECTION_COLORS.published.primary : "#ffffff",
                    borderColor: localPublishedRange === opt.value ? SECTION_COLORS.published.primary + "40" : "transparent",
                    borderWidth: "1px",
                  }}
                >
                  {t(opt.labelKey)}
                </motion.button>
              ))}
            </div>
          </AccordionSection>

        {/* Rooms Section */}
        <AccordionSection
          title={t("filterRooms")}
          section="rooms"
          color={SECTION_COLORS.rooms}
          summary={`${profile?.min_rooms || 0} - ${profile?.max_rooms || "∞"}`}
        >
          <div className="grid grid-cols-3 gap-2">
            {roomOptions.map((opt) => (
              <motion.button
                key={`${opt.min}-${opt.max}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleRoomSelect(opt.min, opt.max)}
                className="p-2 rounded-lg text-xs font-bold transition-all duration-200"
                style={{
                  background: currentRoomValue === `${opt.min}-${opt.max}` ? SECTION_COLORS.rooms.secondary : "rgba(255, 255, 255, 0.05)",
                  color: currentRoomValue === `${opt.min}-${opt.max}` ? SECTION_COLORS.rooms.primary : "#ffffff",
                  borderColor: currentRoomValue === `${opt.min}-${opt.max}` ? SECTION_COLORS.rooms.primary + "40" : "transparent",
                  borderWidth: "1px",
                }}
              >
                {opt.label}
              </motion.button>
            ))}
          </div>
        </AccordionSection>
      </div>

      {/* Search Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-20 left-4 right-4 max-w-[388px] mx-auto p-3 rounded-xl font-bold text-sm transition-all duration-300"
        style={{
          background: "linear-gradient(135deg, #00d9ff 0%, #a855f7 100%)",
          color: "#0a0e14",
          boxShadow: "0 0 30px rgba(0, 217, 255, 0.4), 0 0 60px rgba(168, 85, 247, 0.2)",
        }}
      >
        <div className="flex items-center justify-center gap-2">
          <Search size={16} />
          {t("filterSearch")}
        </div>
      </motion.button>
    </motion.div>
  );
}
