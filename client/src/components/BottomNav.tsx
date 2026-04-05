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
            background: "linear-gradient(180deg, oklch(0.12 0.02 250 / 92%), oklch(0.08 0.015 250 / 88%))",
            border: "1px solid oklch(1 0 0 / 9%)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 -4px 30px oklch(0 0 0 / 30%)",
          }}
        >
          {items.map((item) => {
            const isActive = activeSection === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                disabled={item.disabled}
                onClick={() => setActiveSection(item.id)}
                className={`relative flex flex-col items-center gap-0.5 py-2 px-5 rounded-2xl transition-all duration-200 ${
                  item.disabled ? "opacity-30" : ""
                } ${isActive ? "bg-[oklch(0.82_0.16_75/12%)]" : ""}`}
              >
                <Icon
                  className={`w-5 h-5 transition-colors duration-200 ${
                    isActive ? "text-[oklch(0.82_0.16_75)]" : "text-[oklch(0.5_0.02_250)]"
                  }`}
                />
                <span
                  className={`text-[10px] font-semibold transition-colors duration-200 ${
                    isActive ? "text-[oklch(0.82_0.16_75)]" : "text-[oklch(0.5_0.02_250)]"
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-[oklch(0.82_0.16_75)]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}
