import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import IntroScreen from "@/components/IntroScreen";
import FilterPanel from "@/components/FilterPanel";
import ResultsPanel from "@/components/ResultsPanel";
import BottomNav from "@/components/BottomNav";
import DebugAuth from "@/components/DebugAuth";

export default function Home() {
  const { activeSection, profile } = useApp();

  return (
    <div className="min-h-[100dvh] max-w-[640px] mx-auto">
      <AnimatePresence mode="wait">
        {activeSection === "home" && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <IntroScreen />
            <DebugAuth />
          </motion.div>
        )}

        {activeSection === "filter" && profile && (
          <motion.div
            key="filter"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            <FilterPanel />
          </motion.div>
        )}

        {activeSection === "results" && (
          <motion.div
            key="results"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            <ResultsPanel />
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
