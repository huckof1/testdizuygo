import { motion } from "framer-motion";
import { Home, SlidersHorizontal, LayoutList } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

/*
 * BottomNav — iOS-style frosted glass tab bar
 * - glass-nav background with strong blur
 * - Animated active indicator with amber glow
 * - Spring-based icon scaling
 */

export default function BottomNav() {
  const { t, profile, activeSection, setActiveSection, hasSearched } = useApp();

  if (!profile) return null;

  const items = [
    { id: "home" as const, icon: Home, label: t("navHome"), disabled: false },
    { id: "filter" as const, icon: SlidersHorizontal, label: t("navFilter"), disabled: false },
    { id: "results" as const, icon: LayoutList, label: t("navResults"), disabled: !hasSearched },
  ];

  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 25, delay: 0.3 }}
      className="fixed bottom-0 left-0 right-0 z-40"
    >
      <div className="mx-auto max-w-[640px]">
        <div className="glass-nav mx-3 mb-3 flex items-center justify-around rounded-[22px] py-2 px-2">
          {items.map((item) => {
            const isActive = activeSection === item.id;
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.85 }}
                whileHover={{ scale: 1.05 }}
                disabled={item.disabled}
                onClick={() => setActiveSection(item.id)}
                className={`relative flex flex-col items-center gap-1 py-2.5 px-5 rounded-2xl transition-all duration-300 ${
                  item.disabled ? "opacity-25 pointer-events-none" : ""
                }`}
              >
                {/* Active glow background */}
                {isActive && (
                  <motion.div
                    layoutId="nav-glow"
                    className="absolute inset-0 rounded-2xl"
                    style={{
                      background: "rgba(234, 179, 8, 0.08)",
                      border: "1px solid rgba(234, 179, 8, 0.15)",
                      boxShadow: "0 0 20px rgba(234, 179, 8, 0.1)",
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}

                {/* Active top indicator line */}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full"
                    style={{
                      background: "linear-gradient(90deg, transparent, #eab308, transparent)",
                      boxShadow: "0 0 12px rgba(234, 179, 8, 0.5)",
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}

                <motion.div
                  animate={{ scale: isActive ? 1.1 : 0.9, y: isActive ? -1 : 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <Icon
                    className="w-5 h-5 transition-colors duration-300"
                    style={{
                      color: isActive ? "#eab308" : "rgba(255,255,255,0.3)",
                      filter: isActive ? "drop-shadow(0 0 6px rgba(234,179,8,0.4))" : "none",
                    }}
                  />
                </motion.div>

                <span
                  className="text-[10px] font-bold tracking-wide transition-colors duration-300 relative z-10"
                  style={{
                    color: isActive ? "#eab308" : "rgba(255,255,255,0.25)",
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
