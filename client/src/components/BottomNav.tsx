import { motion } from "framer-motion";
import { Home, SlidersHorizontal, LayoutList } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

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
      initial={{ y: 80 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed bottom-0 left-0 right-0 z-40"
    >
      <div className="mx-auto max-w-[640px]">
        <div
          className="mx-3 mb-3 flex items-center justify-around rounded-[22px] py-2 px-2"
          style={{
            background: "oklch(0.08 0.015 260 / 70%)",
            border: "1px solid oklch(1 0 0 / 10%)",
            backdropFilter: "blur(40px) saturate(1.6)",
            WebkitBackdropFilter: "blur(40px) saturate(1.6)",
            boxShadow: "0 -4px 40px oklch(0 0 0 / 30%), inset 0 1px 0 oklch(1 0 0 / 6%)",
          }}
        >
          {items.map((item) => {
            const isActive = activeSection === item.id;
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.88 }}
                disabled={item.disabled}
                onClick={() => setActiveSection(item.id)}
                className={`relative flex flex-col items-center gap-1 py-2.5 px-5 rounded-2xl transition-all duration-300 ${
                  item.disabled ? "opacity-25" : ""
                } ${isActive ? "bg-[oklch(0.82_0.16_75/10%)]" : ""}`}
              >
                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-6 h-[2px] rounded-full"
                    style={{
                      background: "oklch(0.82 0.16 75)",
                      boxShadow: "0 0 12px oklch(0.82 0.16 75 / 50%)",
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}

                <motion.div
                  animate={{
                    scale: isActive ? 1.05 : 0.92,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <Icon
                    className="w-5 h-5 transition-colors duration-300"
                    style={{
                      color: isActive ? "oklch(0.82 0.16 75)" : "oklch(0.45 0.01 260)",
                    }}
                  />
                </motion.div>

                <span
                  className="text-[10px] font-semibold tracking-wide transition-colors duration-300"
                  style={{
                    color: isActive ? "oklch(0.82 0.16 75)" : "oklch(0.4 0.01 260)",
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
