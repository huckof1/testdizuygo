import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import KazakhstanMapBackground from "@/components/KazakhstanMapBackground";
import IntroScreen from "@/components/IntroScreen";
import FilterPanel from "@/components/FilterPanel";
import ResultsPanel from "@/components/ResultsPanel";
import BottomNav from "@/components/BottomNav";
import DebugAuth from "@/components/DebugAuth";

/*
 * Home — Main page with only Kazakhstan map background
 * Minimal, clean, focused on the map
 */

const SECTION_THEME: Record<string, "intro" | "filter" | "results"> = {
  home: "intro",
  filter: "filter",
  results: "results",
};

// Different transition styles per section for variety
const TRANSITIONS = {
  intro: {
    initial: { opacity: 0, y: 40, scale: 0.92, filter: "blur(8px)" },
    animate: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, y: -30, scale: 0.94, filter: "blur(6px)" },
  },
  filter: {
    initial: { opacity: 0, x: 80, scale: 0.93, filter: "blur(6px)" },
    animate: { opacity: 1, x: 0, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, x: -80, scale: 0.93, filter: "blur(6px)" },
  },
  results: {
    initial: { opacity: 0, x: 80, scale: 0.93, filter: "blur(6px)" },
    animate: { opacity: 1, x: 0, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, x: -80, scale: 0.93, filter: "blur(6px)" },
  },
};

const spring = { type: "spring" as const, stiffness: 100, damping: 22, mass: 1.2 };

export default function Home() {
  const { activeSection, profile } = useApp();

  return (
    <div className="min-h-[100dvh] relative overflow-hidden bg-black">
      {/* Kazakhstan map background — muted, twinkling on black */}
      <KazakhstanMapBackground />

      {/* Content layer */}
      <div className="relative z-10 max-w-[640px] mx-auto">
        <AnimatePresence mode="wait">
          {activeSection === "home" && (
            <motion.div
              key="home"
              {...TRANSITIONS.intro}
              transition={spring}
            >
              <IntroScreen />
              <DebugAuth />
            </motion.div>
          )}

          {activeSection === "filter" && profile && (
            <motion.div
              key="filter"
              {...TRANSITIONS.filter}
              transition={spring}
            >
              <FilterPanel />
            </motion.div>
          )}

          {activeSection === "results" && (
            <motion.div
              key="results"
              {...TRANSITIONS.results}
              transition={spring}
            >
              <ResultsPanel />
            </motion.div>
          )}
        </AnimatePresence>

        <BottomNav />
      </div>
    </div>
  );
}
