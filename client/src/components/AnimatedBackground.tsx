import { useEffect } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";

/*
 * UYGO Dynamic Background — Ultra-dynamic version
 * - 6 animated mesh gradient blobs — LARGER, BRIGHTER, FASTER
 * - Mouse/touch following gradient with strong glow
 * - Unique color themes per screen with smooth crossfade
 * - Rotating light rays for cinematic depth
 * - Noise texture + vignette
 */

interface ThemeColors {
  blob1: string;
  blob2: string;
  blob3: string;
  blob4: string;
  blob5: string;
  blob6: string;
  cursor: string;
  ray: string;
}

const THEMES: Record<string, ThemeColors> = {
  home: {
    blob1: "rgba(234, 179, 8, 0.55)",
    blob2: "rgba(59, 130, 246, 0.45)",
    blob3: "rgba(168, 85, 247, 0.4)",
    blob4: "rgba(20, 184, 166, 0.45)",
    blob5: "rgba(249, 115, 22, 0.35)",
    blob6: "rgba(234, 88, 12, 0.3)",
    cursor: "rgba(234, 179, 8, 0.35)",
    ray: "rgba(234, 179, 8, 0.04)",
  },
  filter: {
    blob1: "rgba(20, 184, 166, 0.55)",
    blob2: "rgba(59, 130, 246, 0.45)",
    blob3: "rgba(99, 102, 241, 0.4)",
    blob4: "rgba(168, 85, 247, 0.35)",
    blob5: "rgba(6, 182, 212, 0.45)",
    blob6: "rgba(34, 211, 238, 0.3)",
    cursor: "rgba(20, 184, 166, 0.3)",
    ray: "rgba(20, 184, 166, 0.03)",
  },
  results: {
    blob1: "rgba(99, 102, 241, 0.55)",
    blob2: "rgba(139, 92, 246, 0.45)",
    blob3: "rgba(236, 72, 153, 0.35)",
    blob4: "rgba(20, 184, 166, 0.4)",
    blob5: "rgba(59, 130, 246, 0.45)",
    blob6: "rgba(168, 85, 247, 0.3)",
    cursor: "rgba(139, 92, 246, 0.3)",
    ray: "rgba(139, 92, 246, 0.03)",
  },
};

interface Props {
  theme?: string;
}

export default function AnimatedBackground({ theme = "home" }: Props) {
  const colors = THEMES[theme] || THEMES.home;

  // Mouse/touch tracking with spring physics
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);
  const springX = useSpring(mouseX, { stiffness: 30, damping: 20, mass: 1.2 });
  const springY = useSpring(mouseY, { stiffness: 30, damping: 20, mass: 1.2 });

  useEffect(() => {
    const handleMove = (cx: number, cy: number) => {
      mouseX.set((cx / window.innerWidth) * 100);
      mouseY.set((cy / window.innerHeight) * 100);
    };
    const onMouse = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("touchmove", onTouch);
    };
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ zIndex: 0 }}>
      {/* Deep dark base */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, #020408 0%, #070b15 40%, #0a0f1e 70%, #040610 100%)" }} />

      {/* Animated blobs — crossfade on theme change */}
      <AnimatePresence mode="wait">
        <motion.div
          key={theme}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.8, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {/* Blob 1 — HUGE, slow orbit top-left */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: "80vmax", height: "80vmax",
              background: `radial-gradient(circle at 40% 40%, ${colors.blob1}, transparent 65%)`,
              filter: "blur(60px)",
              top: "-25%", left: "-20%",
            }}
            animate={{
              x: ["0%", "40%", "20%", "-10%", "0%"],
              y: ["0%", "30%", "50%", "15%", "0%"],
              scale: [1, 1.3, 0.85, 1.2, 1],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Blob 2 — large, counter-orbit right */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: "70vmax", height: "70vmax",
              background: `radial-gradient(circle at 60% 40%, ${colors.blob2}, transparent 65%)`,
              filter: "blur(55px)",
              top: "5%", right: "-25%",
            }}
            animate={{
              x: ["0%", "-50%", "-25%", "15%", "0%"],
              y: ["0%", "40%", "-10%", "30%", "0%"],
              scale: [1, 0.8, 1.35, 0.9, 1],
            }}
            transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Blob 3 — fast, rotating bottom-left */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: "60vmax", height: "60vmax",
              background: `radial-gradient(circle at center, ${colors.blob3}, transparent 65%)`,
              filter: "blur(50px)",
              bottom: "-15%", left: "10%",
            }}
            animate={{
              x: ["0%", "35%", "-25%", "45%", "0%"],
              y: ["0%", "-40%", "-20%", "-35%", "0%"],
              scale: [1, 1.2, 0.75, 1.3, 1],
              rotate: [0, 90, 180, 270, 360],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Blob 4 — center, aggressive pulsing */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: "55vmax", height: "55vmax",
              background: `radial-gradient(circle at center, ${colors.blob4}, transparent 65%)`,
              filter: "blur(55px)",
              top: "35%", left: "35%",
            }}
            animate={{
              scale: [0.6, 1.5, 0.7, 1.4, 0.6],
              opacity: [0.4, 1, 0.5, 0.9, 0.4],
              x: ["-15%", "20%", "-10%", "15%", "-15%"],
              y: ["-15%", "15%", "-20%", "10%", "-15%"],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Blob 5 — bottom-right, drifting */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: "65vmax", height: "65vmax",
              background: `radial-gradient(circle at 60% 60%, ${colors.blob5}, transparent 65%)`,
              filter: "blur(55px)",
              bottom: "-30%", right: "-5%",
            }}
            animate={{
              x: ["0%", "-30%", "25%", "-20%", "0%"],
              y: ["0%", "-25%", "20%", "-30%", "0%"],
              scale: [1, 1.3, 0.8, 1.2, 1],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Blob 6 — small accent, fast */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: "35vmax", height: "35vmax",
              background: `radial-gradient(circle at center, ${colors.blob6}, transparent 60%)`,
              filter: "blur(40px)",
              top: "60%", left: "60%",
            }}
            animate={{
              x: ["-20%", "30%", "-30%", "25%", "-20%"],
              y: ["-25%", "20%", "-15%", "30%", "-25%"],
              scale: [0.8, 1.4, 0.7, 1.3, 0.8],
              rotate: [0, -120, -240, -360],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Interactive cursor-following gradient — STRONGER */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: "45vmax", height: "45vmax",
          background: `radial-gradient(circle at center, ${colors.cursor}, transparent 50%)`,
          filter: "blur(40px)",
          left: springX as any,
          top: springY as any,
          x: "-50%", y: "-50%",
          mixBlendMode: "screen",
        }}
      />

      {/* Rotating light rays — cinematic */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          width: "300%", height: "2px",
          background: `linear-gradient(90deg, transparent 20%, ${colors.ray}, transparent 80%)`,
          top: "25%", left: "-100%",
          transformOrigin: "center",
        }}
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute pointer-events-none"
        style={{
          width: "300%", height: "2px",
          background: `linear-gradient(90deg, transparent 20%, ${colors.ray}, transparent 80%)`,
          top: "55%", left: "-100%",
          transformOrigin: "center",
        }}
        animate={{ rotate: [360, 0] }}
        transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute pointer-events-none"
        style={{
          width: "300%", height: "1px",
          background: `linear-gradient(90deg, transparent 30%, rgba(255,255,255,0.02), transparent 70%)`,
          top: "75%", left: "-100%",
          transformOrigin: "center",
        }}
        animate={{ rotate: [180, 540] }}
        transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
      />

      {/* Noise texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          opacity: 0.5,
        }}
      />

      {/* Vignette — softer */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.45) 100%)",
        }}
      />
    </div>
  );
}
