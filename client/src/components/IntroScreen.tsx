import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Globe } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import type { Language } from "@/lib/i18n";

const LANG_OPTIONS: { value: Language; label: string }[] = [
  { value: "ru", label: "RU" },
  { value: "kk", label: "KZ" },
  { value: "en", label: "EN" },
];

const springTransition = {
  type: "spring" as const,
  stiffness: 200,
  damping: 25,
  mass: 0.8,
};

export default function IntroScreen() {
  const { t, lang, setLang, chooseIntroMode, badge } = useApp();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="relative min-h-[100dvh] flex flex-col items-center justify-center px-6 py-12"
    >
      {/* Decorative floating orbs */}
      <div className="floating-orb floating-orb-1" />
      <div className="floating-orb floating-orb-2" />
      <div className="floating-orb floating-orb-3" />

      {/* Main card */}
      <motion.div
        initial={{ y: 40, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ ...springTransition, delay: 0.15 }}
        className="glass-panel-strong w-full max-w-[420px] p-8 relative z-10"
      >
        {/* Inner glow */}
        <div
          className="absolute inset-0 rounded-[24px] pointer-events-none"
          style={{
            background: "linear-gradient(135deg, oklch(1 0 0 / 6%) 0%, transparent 40%, transparent 60%, oklch(1 0 0 / 3%) 100%)",
          }}
        />

        <div className="relative z-10 flex flex-col gap-7">
          {/* Logo area */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...springTransition, delay: 0.3 }}
            className="flex flex-col gap-3"
          >
            <div className="flex items-center gap-2">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkles className="w-5 h-5 text-[oklch(0.82_0.16_75)]" />
              </motion.div>
              <span className="eyebrow">{t("introEyebrow")}</span>
            </div>

            <h1
              className="text-[36px] font-extrabold leading-[1.05] tracking-[-0.03em]"
              style={{
                background: "linear-gradient(135deg, oklch(0.97 0.005 250) 0%, oklch(0.82 0.16 75) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              {t("brandTitle")}
            </h1>

            <p className="text-[15px] leading-relaxed text-[oklch(0.65_0.015_260)]">
              {t("introText")}
            </p>
          </motion.div>

          {/* Language selector */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...springTransition, delay: 0.45 }}
            className="flex flex-col gap-2"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-[oklch(0.5_0.015_260)]" />
              <span className="text-xs font-semibold text-[oklch(0.5_0.015_260)] uppercase tracking-wider">
                {t("introLanguage")}
              </span>
            </div>
            <div className="pill-toggle">
              {LANG_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setLang(opt.value)}
                  className={`pill-toggle-item ${lang === opt.value ? "active" : ""}`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* CTA buttons */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...springTransition, delay: 0.6 }}
            className="flex flex-col gap-3"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => chooseIntroMode("subscription")}
              className="btn-primary min-h-[56px] text-[16px] rounded-[18px]"
            >
              {t("pay")}
              <ArrowRight className="w-5 h-5" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => chooseIntroMode("trial")}
              className="btn-secondary min-h-[56px] text-[16px] rounded-[18px]"
            >
              {t("tryFree")}
            </motion.button>
          </motion.div>

          {/* Status badge */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex items-center gap-2 self-start"
          >
            <span className="status-dot online" />
            <span className="text-sm font-medium text-[oklch(0.55_0.015_260)]">
              {badge || t("connecting")}
            </span>
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom subtle branding */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-8 text-[11px] font-medium text-[oklch(0.35_0.01_260)] tracking-wider relative z-10"
      >
        KAZA &middot; {new Date().getFullYear()}
      </motion.p>
    </motion.section>
  );
}
