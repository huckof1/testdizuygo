import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Globe, Zap } from "lucide-react";

/*
 * IntroScreen — Modern Creative Design
 * - Bold typography with Space Grotesk headings
 * - Gradient text with dynamic animations
 * - Asymmetric layout with floating elements
 * - Modern glassmorphism with depth
 * - Turquoise accent color throughout
 */

const LANG_OPTIONS = [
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
  return (
    <motion.section
      initial="hidden"
      animate="show"
      variants={stagger}
      className="relative pt-8 pb-32 px-4"
    >
      {/* Decorative floating elements */}
      <motion.div
        variants={float}
        className="absolute top-12 right-8 w-16 h-16 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(0,217,255,0.1) 0%, transparent 70%)",
          boxShadow: "0 0 30px rgba(0,217,255,0.1)",
        }}
      />

      <div className="space-y-6">
        {/* Logo & Tagline */}
        <motion.div variants={slideInLeft} className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <span className="text-xs font-bold tracking-widest text-cyan-400 uppercase">
            Поиск квартир
          </span>
        </motion.div>

        {/* Main Heading */}
        <motion.div variants={fadeUp} className="space-y-2">
          <h1 className="text-4xl font-black leading-tight" style={{
            background: "linear-gradient(135deg, #00d9ff 0%, #0099cc 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}>
            UYGO
          </h1>
          <p className="text-sm text-white/70 leading-relaxed">
            Аренда без кнопочного хаоса. На первом экране только два действия: открыть платный доступ или быстро попробовать бесплатно.
          </p>
        </motion.div>

        {/* Language Selector */}
        <motion.div variants={fadeUp} className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-4 h-4 text-cyan-400" />
            <span className="text-xs text-white/60 font-semibold">ЯЗЫК</span>
          </div>
          <div className="flex gap-2">
            {LANG_OPTIONS.map((opt) => (
              <motion.button
                key={opt.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300"
                style={{
                  background: opt.value === "ru" ? "linear-gradient(135deg, #00d9ff 0%, #0099cc 100%)" : "rgba(255,255,255,0.05)",
                  color: opt.value === "ru" ? "#000" : "#fff",
                  border: "1px solid " + (opt.value === "ru" ? "transparent" : "rgba(255,255,255,0.1)"),
                }}
              >
                {opt.label}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div variants={fadeUp} className="space-y-3 pt-4">
          <motion.button
            whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(0,217,255,0.4)" }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3 rounded-lg font-bold text-base transition-all duration-300 flex items-center justify-center gap-2"
            style={{
              background: "linear-gradient(135deg, #00d9ff 0%, #0099cc 100%)",
              color: "#000",
              boxShadow: "0 0 20px rgba(0,217,255,0.3)",
            }}
          >
            Оплатить <ArrowRight className="w-4 h-4" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, borderColor: "rgba(0,217,255,0.5)" }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3 rounded-lg font-bold text-base transition-all duration-300"
            style={{
              background: "rgba(255,255,255,0.05)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.1)",
              backdropFilter: "blur(10px)",
            }}
          >
            Попробовать бесплатно
          </motion.button>
        </motion.div>

        {/* Footer Info */}
        <motion.div variants={fadeUp} className="pt-4 text-center">
          <p className="text-xs text-white/40">
            UYGO · 2026
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
}
