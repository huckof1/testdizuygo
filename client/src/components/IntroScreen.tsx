import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import type { Language } from "@/lib/i18n";

const HERO_BG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663516315859/MsB4vnYZB8dPbkgSd4z9BD/hero-bg-55Eppas8YrHuFCp7BtaFSz.webp";

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "ru", label: "RU" },
  { value: "kk", label: "KZ" },
  { value: "en", label: "EN" },
];

export default function IntroScreen() {
  const { t, lang, setLang, chooseIntroMode, badge } = useApp();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-[100dvh] flex items-center justify-center p-5 relative"
    >
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30"
        style={{ backgroundImage: `url(${HERO_BG})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[oklch(0.06_0.02_250/60%)] to-[oklch(0.06_0.02_250)]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="glass-panel relative z-10 w-full max-w-[430px] p-6 grid gap-5"
      >
        {/* Copy */}
        <div className="relative z-10">
          <p className="eyebrow">{t("introEyebrow")}</p>
          <h1
            className="mt-2 font-extrabold leading-[0.94]"
            style={{ fontSize: "clamp(34px, 10vw, 52px)" }}
          >
            {t("brandTitle")}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[oklch(0.85_0.01_250)]">
            {t("introText")}
          </p>
        </div>

        {/* Language toggle */}
        <div className="relative z-10 grid gap-2">
          <p className="eyebrow">{t("introLanguage")}</p>
          <div className="flex gap-1 p-1 rounded-2xl bg-[oklch(1_0_0/4%)] border border-[oklch(1_0_0/9%)]">
            {LANGUAGES.map((l) => (
              <button
                key={l.value}
                onClick={() => setLang(l.value)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  lang === l.value
                    ? "bg-[oklch(0.82_0.16_75)] text-[oklch(0.18_0.04_60)] shadow-lg shadow-[oklch(0.82_0.16_75/20%)]"
                    : "text-[oklch(0.7_0.02_250)] hover:text-[oklch(0.9_0.005_250)]"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="relative z-10 grid gap-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => chooseIntroMode("subscription")}
            className="btn-primary min-h-[56px] text-base rounded-2xl"
          >
            {t("pay")}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => chooseIntroMode("trial")}
            className="btn-secondary min-h-[56px] text-base rounded-2xl"
          >
            {t("tryFree")}
          </motion.button>
        </div>

        {/* Status badge */}
        <div className="relative z-10 flex items-center gap-2.5 w-fit px-3.5 py-2.5 rounded-full border border-[oklch(1_0_0/9%)] bg-[oklch(1_0_0/4%)]">
          <span className="status-dot" />
          <span className="text-sm text-[oklch(0.85_0.01_250)]">{badge || t("connecting")}</span>
        </div>
      </motion.div>
    </motion.section>
  );
}
