import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import AnimatedBackground from "@/components/AnimatedBackground";
import IntroScreen from "@/components/IntroScreen";
import FilterPanel from "@/components/FilterPanel";
import ResultsPanel from "@/components/ResultsPanel";
import BottomNav from "@/components/BottomNav";
import DebugAuth from "@/components/DebugAuth";

const pageTransition = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
};

export default function Home() {
  const { activeSection, profile } = useApp();

  return (
    <div className="min-h-[100dvh] relative">
      {/* Живой анимированный фон */}
      <AnimatedBackground />

      {/* Content layer */}
      <div className="relative z-10 max-w-[640px] mx-auto">
        <AnimatePresence mode="wait">
          {activeSection === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={pageTransition}
            >
              <IntroScreen />
              <DebugAuth />
            </motion.div>
          )}

          {activeSection === "filter" && profile && (
            <motion.div
              key="filter"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={pageTransition}
            >
              <FilterPanel />
            </motion.div>
          )}

          {activeSection === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={pageTransition}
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
