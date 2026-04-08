import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Globe, Zap } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import type { Language } from "@/lib/i18n";

/*
 * IntroScreen — Modern Creative Design
 * - Bold typography with Space Grotesk headings
 * - Gradient text with dynamic animations
 * - Asymmetric layout with floating elements
 * - Modern glassmorphism with depth
 * - Turquoise accent color throughout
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
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring" as const, stiffness: 120, damping: 20 } },
};

const slideInLeft = {
  hidden: { opacity: 0, x: -50 },
  show: { opacity: 1, x: 0, transition: { type: "spring" as const, stiffness: 100, damping: 18 } },
};

const float = {
  animate: {
    y: [0, -20, 0],
    transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const },
  },
};

export default function IntroScreen() {
  const { t, lang, setLang, chooseIntroMode } = useApp();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6 }}
      className="relative min-h-[100dvh] flex flex-col items-center justify-center px-5 py-12 z-10 overflow-hidden"
    >
      {/* Floating accent elements */}
      <motion.div
        variants={float}
        animate="animate"
        className="absolute top-20 right-10 w-32 h-32 rounded-full"
        style={{
          background: "radial-gradient(ellipse at 30% 30%, rgba(0,217,255,0.15), transparent 70%)",
          filter: "blur(40px)",
        }}
      />
      <motion.div
        variants={float}
        animate="animate"
        transition={{ duration: 8, delay: 1 }}
        className="absolute bottom-32 left-5 w-40 h-40 rounded-full"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(0,217,255,0.1), transparent 60%)",
          filter: "blur(50px)",
        }}
      />

      {/* Main card with asymmetric design */}
      <motion.div
        initial={{ y: 80, opacity: 0, scale: 0.85, filter: "blur(12px)" }}
        animate={{ y: 0, opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ type: "spring", stiffness: 60, damping: 20, delay: 0.1 }}
        className="glass-panel w-full max-w-[440px] p-10 relative bg-white/15 backdrop-blur-3xl border border-white/20"
      >
        {/* Decorative corner accent */}
        <div className="absolute -top-1 -right-1 w-20 h-20 rounded-full border border-cyan-400/30" />
        <div className="absolute -bottom-2 -left-2 w-16 h-16 rounded-full border border-cyan-400/20" />

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="relative z-10 flex flex-col gap-8"
        >
          {/* Eyebrow with icon */}
          <motion.div variants={fadeUp} className="flex items-center gap-2.5">
            <motion.div
              animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.3, 1.1, 1] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <Zap className="w-5 h-5 text-cyan-400" />
            </motion.div>
            <span className="text-[12px] font-bold tracking-[0.25em] uppercase text-cyan-400/95 font-['Space_Grotesk']">
              {t("introEyebrow")}
            </span>
          </motion.div>

          {/* Brand name — bold and modern with shimmer effect */}
          <motion.div variants={slideInLeft} className="relative">
            <style>{`
              @keyframes shimmer-gradient {
                0% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
                100% { background-position: 0% 50%; }
              }
              .shimmer-text {
                background: linear-gradient(
                  135deg,
                  #ffffff 0%,
                  #e0f2fe 20%,
                  #00d9ff 40%,
                  #00b8d4 60%,
                  #e0f2fe 80%,
                  #ffffff 100%
                );
                background-size: 200% 200%;
                animation: shimmer-gradient 4s ease-in-out infinite;
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
              }
            `}</style>
            <h1
              className="text-[64px] font-black leading-none tracking-[-0.03em] relative font-['Space_Grotesk'] shimmer-text"
              style={{
                filter: "drop-shadow(0 0 30px rgba(0,217,255,0.3))",
              }}
            >
              {t("brandTitle")}
            </h1>
          </motion.div>

          {/* Subtitle — refined */}
          <motion.p
            variants={fadeUp}
            className="text-[15px] leading-[1.8] font-medium text-white/80 max-w-sm"
          >
            {t("introText")}
          </motion.p>

          {/* Language switcher — modern style */}
          <motion.div variants={fadeUp} className="pt-2">
            <div className="flex items-center gap-2.5 mb-3">
              <Globe className="w-4 h-4 text-cyan-400/80" />
              <span className="text-[12px] font-bold uppercase tracking-wider text-cyan-400/80 font-['Space_Grotesk']">
                {t("introLanguage")}
              </span>
            </div>
            <div className="flex gap-2.5">
              {LANG_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileHover={{ scale: 1.08, y: -2 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setLang(opt.value)}
                  className={`flex-1 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
                    lang === opt.value
                      ? "bg-gradient-to-r from-cyan-500 to-cyan-400 text-gray-900 shadow-lg shadow-cyan-500/40 border border-cyan-400"
                      : "bg-white/10 text-white/70 border border-white/20 hover:bg-white/15 hover:text-white/90"
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* CTA buttons — modern and bold */}
          <motion.div variants={fadeUp} className="flex flex-col gap-3.5 pt-2">
            {/* Primary button */}
            <motion.button
              whileHover={{ scale: 1.03, y: -3 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => chooseIntroMode("subscription")}
              className="relative w-full py-4 px-6 rounded-xl font-bold text-[15px] text-white overflow-hidden group"
              style={{
                background: "linear-gradient(135deg, #00d9ff 0%, #00b8d4 100%)",
                boxShadow: "0 0 30px rgba(0,217,255,0.4), inset 0 1px 0 rgba(255,255,255,0.3)",
              }}
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {t("pay")}
                <ArrowRight className="w-5 h-5" />
              </span>
              {/* Shimmer effect */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.3) 50%, transparent 70%)",
                }}
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 4, ease: "easeInOut" as const }}
              />
            </motion.button>

            {/* Secondary button */}
            <motion.button
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => chooseIntroMode("trial")}
              className="w-full py-3.5 px-6 rounded-xl font-bold text-[14px] text-white transition-all duration-300"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1.5px solid rgba(0,217,255,0.4)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1)",
              }}
            >
              {t("tryFree")}
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom branding — modern style */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="mt-12 text-[12px] font-bold tracking-[0.2em] uppercase text-cyan-400/50 font-['Space_Grotesk']"
      >
        UYGO &middot; {new Date().getFullYear()}
      </motion.p>
    </motion.section>
  );
}
