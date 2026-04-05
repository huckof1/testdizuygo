import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, Loader2 } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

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
    return {
      step: "100",
      fromPresets: [3000, 5000, 7000, 10000],
      toPresets: [5000, 8000, 12000, 15000],
    };
  }
  if (paymentPeriod === "daily") {
    return {
      step: "500",
      fromPresets: [5000, 10000, 15000, 20000],
      toPresets: [10000, 20000, 30000, 50000],
    };
  }
  return {
    step: "1000",
    fromPresets: [50000, 100000, 150000, 200000],
    toPresets: [150000, 250000, 350000, 500000],
  };
}

function formatPreset(value: number): string {
  return new Intl.NumberFormat("ru-RU").format(value);
}

export default function FilterPanel() {
  const {
    t, meta, profile, updateProfile, runScan, isScanning, roomOptions,
  } = useApp();

  const [cityQuery, setCityQuery] = useState(profile?.city || "");
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);

  const isPaid = profile?.access_mode === "subscription";

  const paymentOptions = useMemo(() => {
    if (profile?.rental_term === "short") {
      return PAYMENT_PERIOD_OPTIONS.filter((o) => o.value !== "monthly");
    }
    return PAYMENT_PERIOD_OPTIONS.filter((o) => o.value === "monthly");
  }, [profile?.rental_term]);

  const budgetConfig = useMemo(
    () => budgetConfigForPeriod(profile?.payment_period || "monthly"),
    [profile?.payment_period],
  );

  const citySuggestions = useMemo(() => {
    if (!meta) return [];
    const q = cityQuery.trim().toLowerCase();
    if (!q) return meta.popular_cities || meta.cities.slice(0, 8);
    return meta.cities.filter((c) =>
      [c.code, c.labels.ru, c.labels.kk, c.labels.en]
        .join(" ")
        .toLowerCase()
        .includes(q),
    ).slice(0, 8);
  }, [meta, cityQuery]);

  const currentRoomValue = useMemo(() => {
    if (!profile) return "any";
    const match = roomOptions.find(
      (o) => o.min === profile.min_rooms && o.max === profile.max_rooms,
    );
    return match?.value ?? "any";
  }, [profile, roomOptions]);

  const handleRoomChange = useCallback(
    (value: string) => {
      const opt = roomOptions.find((o) => o.value === value);
      if (opt) {
        updateProfile({ min_rooms: opt.min, max_rooms: opt.max });
      }
    },
    [roomOptions, updateProfile],
  );

  const handleRentalTermChange = useCallback(
    (value: string) => {
      const updates: Partial<typeof profile & object> = { rental_term: value };
      if (value === "short") {
        updates.payment_period = "daily";
      } else {
        updates.payment_period = "monthly";
      }
      updateProfile(updates);
    },
    [updateProfile],
  );

  if (!profile || !meta) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="pb-28"
    >
      <div className="px-5 pt-6 pb-4">
        <p className="eyebrow">{t("filterKicker")}</p>
        <h2 className="mt-1 text-2xl font-bold">{t("filterTitle")}</h2>
      </div>

      <div className="px-5 grid gap-5">
        {/* City */}
        <div className="grid gap-2">
          <label className="text-sm font-medium text-[oklch(0.7_0.02_250)]">{t("cityField")}</label>
          <div className="relative">
            <input
              type="text"
              className="glass-input"
              placeholder={t("cityPlaceholder")}
              value={cityQuery}
              onChange={(e) => {
                setCityQuery(e.target.value);
                setShowCitySuggestions(true);
              }}
              onFocus={() => setShowCitySuggestions(true)}
            />
            {showCitySuggestions && citySuggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 z-30 glass-panel p-2 grid gap-0.5 max-h-[240px] overflow-y-auto"
              >
                {citySuggestions.map((city) => {
                  const label = city.labels.ru || city.labels.en || city.code;
                  return (
                    <button
                      key={city.code}
                      type="button"
                      className="text-left px-3 py-2.5 rounded-xl text-sm hover:bg-[oklch(1_0_0/6%)] transition-colors"
                      onClick={() => {
                        setCityQuery(label);
                        updateProfile({ city: label });
                        setShowCitySuggestions(false);
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </div>
        </div>

        {/* District */}
        <div className="grid gap-2">
          <label className="text-sm font-medium text-[oklch(0.7_0.02_250)]">{t("districtField")}</label>
          <input
            type="text"
            className="glass-input"
            placeholder={t("districtPlaceholder")}
            value={profile.district || ""}
            onChange={(e) => updateProfile({ district: e.target.value })}
          />
        </div>

        {/* Rental term */}
        <div className="grid gap-2">
          <label className="text-sm font-medium text-[oklch(0.7_0.02_250)]">{t("rentalTermField")}</label>
          <div className="flex gap-1 p-1 rounded-2xl bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/9%)]">
            {RENTAL_TERM_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleRentalTermChange(opt.value)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  profile.rental_term === opt.value
                    ? "bg-[oklch(0.82_0.16_75)] text-[oklch(0.18_0.04_60)] shadow-lg shadow-[oklch(0.82_0.16_75/20%)]"
                    : "text-[oklch(0.7_0.02_250)] hover:text-[oklch(0.9_0.005_250)]"
                }`}
              >
                {t(opt.labelKey)}
              </button>
            ))}
          </div>
        </div>

        {/* Payment period */}
        <div className="grid gap-2">
          <label className="text-sm font-medium text-[oklch(0.7_0.02_250)]">{t("paymentPeriodField")}</label>
          <div className="flex gap-1 p-1 rounded-2xl bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/9%)]">
            {paymentOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => updateProfile({ payment_period: opt.value })}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  profile.payment_period === opt.value
                    ? "bg-[oklch(0.82_0.16_75)] text-[oklch(0.18_0.04_60)] shadow-lg shadow-[oklch(0.82_0.16_75/20%)]"
                    : "text-[oklch(0.7_0.02_250)] hover:text-[oklch(0.9_0.005_250)]"
                }`}
              >
                {t(opt.labelKey)}
              </button>
            ))}
          </div>
        </div>

        {/* Price range */}
        <div className="grid gap-2">
          <div className="flex gap-3">
            <div className="flex-1 grid gap-1.5">
              <label className="text-sm font-medium text-[oklch(0.7_0.02_250)]">{t("priceFromField")}</label>
              <input
                type="number"
                className="glass-input font-mono"
                step={budgetConfig.step}
                value={profile.min_price_kzt ?? ""}
                onChange={(e) =>
                  updateProfile({ min_price_kzt: e.target.value ? Number(e.target.value) : null })
                }
              />
              <div className="flex flex-wrap gap-1.5 mt-1">
                {budgetConfig.fromPresets.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/7%)] text-[oklch(0.7_0.02_250)] hover:bg-[oklch(1_0_0/8%)] transition-colors"
                    onClick={() => updateProfile({ min_price_kzt: v })}
                  >
                    {formatPreset(v)}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 grid gap-1.5">
              <label className="text-sm font-medium text-[oklch(0.7_0.02_250)]">{t("priceToField")}</label>
              <input
                type="number"
                className="glass-input font-mono"
                step={budgetConfig.step}
                value={profile.max_price_kzt ?? ""}
                onChange={(e) =>
                  updateProfile({ max_price_kzt: e.target.value ? Number(e.target.value) : null })
                }
              />
              <div className="flex flex-wrap gap-1.5 mt-1">
                {budgetConfig.toPresets.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/7%)] text-[oklch(0.7_0.02_250)] hover:bg-[oklch(1_0_0/8%)] transition-colors"
                    onClick={() => updateProfile({ max_price_kzt: v })}
                  >
                    {formatPreset(v)}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="text-xs text-[oklch(0.5_0.02_250)]">
            {t(`budgetHint${profile.payment_period === "hourly" ? "Hourly" : profile.payment_period === "daily" ? "Daily" : "Monthly"}`)} · {t("blankMeansUnlimited")}
          </p>
        </div>

        {/* Freshness (paid only) */}
        {isPaid && (
          <div className="grid gap-2">
            <label className="text-sm font-medium text-[oklch(0.7_0.02_250)]">{t("freshnessField")}</label>
            <p className="text-xs text-[oklch(0.5_0.02_250)]">{t("freshnessHint")}</p>
            <div className="flex flex-wrap gap-1.5">
              {PUBLISHED_RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => updateProfile({ published_range: opt.value })}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    profile.published_range === opt.value
                      ? "bg-[oklch(0.82_0.16_75)] text-[oklch(0.18_0.04_60)] shadow-lg shadow-[oklch(0.82_0.16_75/20%)]"
                      : "bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/9%)] text-[oklch(0.7_0.02_250)] hover:text-[oklch(0.9_0.005_250)]"
                  }`}
                >
                  {t(opt.labelKey)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Rooms */}
        <div className="grid gap-2">
          <label className="text-sm font-medium text-[oklch(0.7_0.02_250)]">{t("roomsField")}</label>
          <div className="flex flex-wrap gap-1.5">
            {roomOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleRoomChange(opt.value)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  currentRoomValue === opt.value
                    ? "bg-[oklch(0.82_0.16_75)] text-[oklch(0.18_0.04_60)] shadow-lg shadow-[oklch(0.82_0.16_75/20%)]"
                    : "bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/9%)] text-[oklch(0.7_0.02_250)] hover:text-[oklch(0.9_0.005_250)]"
                }`}
              >
                {t(opt.labelKey)}
              </button>
            ))}
          </div>
        </div>

        {/* Scan button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={runScan}
          disabled={isScanning}
          className="btn-primary min-h-[56px] text-base rounded-2xl mt-2"
        >
          {isScanning ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {t("scanning")}
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              {t("scan")}
            </>
          )}
        </motion.button>
      </div>
    </motion.section>
  );
}
