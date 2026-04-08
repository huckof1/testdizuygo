import { motion } from "framer-motion";
import { Home, SlidersHorizontal, LayoutList } from "lucide-react";

/*
 * BottomNav — Minimal transparent tab bar
 * - No visible background, only icons
 * - Turquoise accent color (#00d9ff)
 * - Compact design
 */

interface BottomNavProps {
  activeSection: "home" | "filter" | "results";
  onSectionChange: (section: "home" | "filter" | "results") => void;
}

export default function BottomNav({ activeSection, onSectionChange }: BottomNavProps) {
  const items = [
    { id: "home" as const, icon: Home, label: "Home", disabled: false },
    { id: "filter" as const, icon: SlidersHorizontal, label: "Filter", disabled: false },
    { id: "results" as const, icon: LayoutList, label: "Results", disabled: false },
  ];

  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 25, delay: 0.3 }}
      className="fixed bottom-0 left-0 right-0 z-40"
    >
      <div className="mx-auto max-w-[640px]">
        <div className="mx-3 mb-3 flex items-center justify-around py-1 px-2">
          {items.map((item) => {
            const isActive = activeSection === item.id;
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.85 }}
                whileHover={{ scale: 1.05 }}
                disabled={item.disabled}
                onClick={() => onSectionChange(item.id)}
                className={`relative flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl transition-all duration-300 ${
                  item.disabled ? "opacity-25 pointer-events-none" : ""
                }`}
              >
                {/* Active glow background - minimal */}
                {isActive && (
                  <motion.div
                    layoutId="nav-glow"
                    className="absolute inset-0 rounded-xl"
                    style={{
                      background: "rgba(0, 217, 255, 0.05)",
                      border: "1px solid rgba(0, 217, 255, 0.1)",
                      boxShadow: "0 0 12px rgba(0, 217, 255, 0.08)",
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}

                {/* Active top indicator line - turquoise */}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-6 h-[2px] rounded-full"
                    style={{
                      background: "linear-gradient(90deg, transparent, #00d9ff, transparent)",
                      boxShadow: "0 0 10px rgba(0, 217, 255, 0.6)",
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}

                <motion.div
                  animate={{ scale: isActive ? 1.1 : 0.9, y: isActive ? -1 : 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <Icon
                    className="w-6 h-6 transition-colors duration-300"
                    style={{
                      color: isActive ? "#00d9ff" : "rgba(255,255,255,0.7)",
                      filter: isActive ? "drop-shadow(0 0 8px rgba(0,217,255,0.8))" : "drop-shadow(0 0 4px rgba(0,217,255,0.3))",
                    }}
                  />
                </motion.div>

                <span
                  className="text-[8px] font-bold tracking-wide transition-colors duration-300 relative z-10 hidden"
                  style={{
                    color: isActive ? "#00d9ff" : "rgba(255,255,255,0.25)",
                  }}
                >
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Safe area for iOS */}
      <div className="h-[env(safe-area-inset-bottom,0px)]" />
    </motion.nav>
  );
}
