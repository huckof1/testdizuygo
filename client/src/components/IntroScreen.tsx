import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Globe } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import type { Language } from "@/lib/i18n";

/*
 * IntroScreen — Premium Liquid Glass welcome
 * - Shimmer effect on primary CTA button
 * - Pulsing glow behind logo (CYAN, not yellow)
 * - Staggered spring entrance animations
 * - Glass chips for language selection
 * - NO YELLOW COLORS - only cyan/turquoise
 */

const LANG_OPTIONS: { value: Language; label: string }[] = [
  { value: "ru", label: "RU" },
  { value: "kk", label: "KZ" },
  { value: "en", label: "EN" },
];

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.3 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring" as const, stiffness: 100, damping: 18 } },
};

export default function IntroScreen() {
  const { t, lang, setLang, chooseIntroMode, badge } = useApp();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6 }}
      className="relative min-h-[100dvh] flex flex-col items-center justify-center px-5 py-12 z-10"
    >
      {/* Main glass card — PLUMP (bg-white/20 instead of /10) */}
      <motion.div
        initial={{ y: 60, opacity: 0, scale: 0.88, filter: "blur(10px)" }}
        animate={{ y: 0, opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ type: "spring", stiffness: 70, damping: 18, delay: 0.15 }}
        className="glass-panel w-full max-w-[400px] p-8 relative bg-white/20 backdrop-blur-3xl"
      >
        {/* Ambient glow behind card — CYAN, not yellow */}
        <div
          className="absolute -inset-8 rounded-[3rem] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at 50% 30%, rgba(0,217,255,0.12), transparent 70%)",
            filter: "blur(30px)",
          }}
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="relative z-10 flex flex-col gap-6"
        >
          {/* Eyebrow — CYAN, not yellow */}
          <motion.div variants={fadeUp} className="flex items-center gap-2">
            <motion.div
              animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </motion.div>
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-cyan-400/90">
              {t("introEyebrow")}
            </span>
          </motion.div>

          {/* Brand name with animated gradient — CYAN gradient, not yellow */}
          <motion.div variants={fadeUp} className="relative">
            {/* Pulsing glow behind text — CYAN, not yellow */}
            <motion.div
              className="absolute -inset-4 pointer-events-none"
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [0.95, 1.05, 0.95],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              style={{
                background: "radial-gradient(ellipse at 30% 50%, rgba(0,217,255,0.2), transparent 60%)",
                filter: "blur(20px)",
              }}
            />
            <h1
              className="text-[52px] font-extrabold leading-none tracking-[-0.04em] relative"
              style={{
                background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 25%, #00d9ff 65%, #00bcd4 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "drop-shadow(0 0 25px rgba(0,217,255,0.25))",
              }}
            >
              {t("brandTitle")}
            </h1>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            variants={fadeUp}
            className="text-[14px] leading-[1.7] font-medium text-white/85"
          >
            {t("introText")}
          </motion.p>

          {/* Language switcher — glass chips */}
          <motion.div variants={fadeUp}>
            <div className="flex items-center gap-2 mb-2.5">
              <Globe className="w-3.5 h-3.5 text-cyan-400/70" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400/70">
                {t("introLanguage")}
              </span>
            </div>
            <div className="flex gap-2">
              {LANG_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileHover={{ scale: 1.06, y: -1 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => setLang(opt.value)}
                  className={`glass-chip flex-1 justify-center text-sm font-bold py-2.5 ${
                    lang === opt.value ? "active" : ""
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* CTA buttons — liquid glass with shimmer */}
          <motion.div variants={fadeUp} className="flex flex-col gap-3 mt-1">
            {/* Primary — CYAN glow + shimmer */}
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => chooseIntroMode("subscription")}
              className="glass-btn glass-btn-primary w-full flex items-center justify-center gap-2 py-4 text-[15px] relative overflow-hidden bg-cyan-500/90 hover:bg-cyan-400"
            >
              {/* Shimmer sweep */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.25) 50%, transparent 60%)",
                }}
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }}
              />
              <span className="font-bold relative z-10 text-white">{t("pay")}</span>
              <ArrowRight className="w-4.5 h-4.5 relative z-10 text-white" />
            </motion.button>

            {/* Secondary — neutral glass */}
            <motion.button
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => chooseIntroMode("trial")}
              className="glass-btn w-full py-3.5 text-[14px] font-semibold text-white border border-cyan-400/30 hover:border-cyan-400/60"
            >
              {t("tryFree")}
            </motion.button>
          </motion.div>

          {/* Connection status */}
          <motion.div variants={fadeUp} className="flex justify-center">
            <div className="glass-badge success">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-white/80">{badge || t("connecting")}</span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom branding */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="mt-8 text-[11px] font-semibold tracking-[0.15em] uppercase text-cyan-400/60"
      >
        UYGO &middot; {new Date().getFullYear()}
      </motion.p>
    </motion.section>
  );
}
