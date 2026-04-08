import { motion } from "framer-motion";
import { Search, MapPin, ChevronDown } from "lucide-react";
import { useState } from "react";

/*
 * FilterPanel — Accordion-style collapsible sections
 * - Each section expands on click
 * - Shows only entered data when collapsed
 * - Compact mobile-first design
 */

const CITIES = [
  "Алматы",
  "Астана",
  "Шымкент",
  "Караганда",
  "Актобе",
  "Атырау",
  "Павлодар",
  "Усть-Каменогорск",
  "Кокшетау",
  "Актау",
];

const ROOM_OPTIONS = [
  { value: "any", label: "Все" },
  { value: "1", label: "1 комната" },
  { value: "2", label: "2 комнаты" },
  { value: "3", label: "3 комнаты" },
  { value: "4+", label: "4+ комнаты" },
];

const spring = { type: "spring" as const, stiffness: 250, damping: 25 };

interface AccordionSectionProps {
  title: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  summary?: string;
}

function AccordionSection({ title, isExpanded, onToggle, children, summary }: AccordionSectionProps) {
  return (
    <motion.div
      className="border-b border-white/5 py-3"
      initial={false}
    >
      <motion.button
        onClick={onToggle}
        className="w-full flex items-center justify-between py-2 px-2 rounded-lg hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2 text-left">
          <span className="text-sm font-bold text-cyan-400">{title}</span>
          {summary && <span className="text-xs text-white/50">{summary}</span>}
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={spring}
        >
          <ChevronDown className="w-4 h-4 text-white/40" />
        </motion.div>
      </motion.button>

      <motion.div
        initial={false}
        animate={{
          height: isExpanded ? "auto" : 0,
          opacity: isExpanded ? 1 : 0,
        }}
        transition={spring}
        className="overflow-hidden"
      >
        <div className="px-2 py-3 space-y-3">
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function FilterPanel() {
  const [expandedSection, setExpandedSection] = useState<string | null>("city");
  const [city, setCity] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [rooms, setRooms] = useState("any");
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);

  const citySuggestions = city.trim()
    ? CITIES.filter(c => c.toLowerCase().includes(city.toLowerCase()))
    : CITIES;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
      className="relative pt-6 pb-32 px-4"
    >
      <div className="space-y-1 mb-6">
        <h2 className="text-xl font-black" style={{
          background: "linear-gradient(135deg, #00d9ff 0%, #0099cc 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}>
          Настройка поиска
        </h2>
      </div>

      {/* City Section */}
      <AccordionSection
        title="Город"
        isExpanded={expandedSection === "city"}
        onToggle={() => setExpandedSection(expandedSection === "city" ? null : "city")}
        summary={city || "Выберите"}
      >
        <div className="relative space-y-2">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onFocus={() => setShowCitySuggestions(true)}
            placeholder="Введите город..."
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-cyan-400/50"
          />
          {showCitySuggestions && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-black border border-white/10 rounded-lg overflow-hidden z-50 max-h-60 overflow-y-auto">
              {citySuggestions.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCity(c);
                    setShowCitySuggestions(false);
                    setExpandedSection(null);
                  }}
                  className="w-full px-3 py-2 text-left text-sm text-white hover:bg-white/10 transition-colors"
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </AccordionSection>

      {/* Price Section */}
      <AccordionSection
        title="Цена"
        isExpanded={expandedSection === "price"}
        onToggle={() => setExpandedSection(expandedSection === "price" ? null : "price")}
        summary={minPrice || maxPrice ? `${minPrice || "0"} - ${maxPrice || "∞"}` : "Любая"}
      >
        <div className="space-y-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="От"
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-cyan-400/50"
          />
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="До"
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-cyan-400/50"
          />
        </div>
      </AccordionSection>

      {/* Rooms Section */}
      <AccordionSection
        title="Комнаты"
        isExpanded={expandedSection === "rooms"}
        onToggle={() => setExpandedSection(expandedSection === "rooms" ? null : "rooms")}
        summary={ROOM_OPTIONS.find(r => r.value === rooms)?.label}
      >
        <div className="grid grid-cols-3 gap-2">
          {ROOM_OPTIONS.map((opt) => (
            <motion.button
              key={opt.value}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setRooms(opt.value);
                setExpandedSection(null);
              }}
              className="py-2 rounded-lg text-xs font-bold transition-all"
              style={{
                background: rooms === opt.value ? "linear-gradient(135deg, #00d9ff 0%, #0099cc 100%)" : "rgba(255,255,255,0.05)",
                color: rooms === opt.value ? "#000" : "#fff",
                border: rooms === opt.value ? "none" : "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {opt.label}
            </motion.button>
          ))}
        </div>
      </AccordionSection>

      {/* Search Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full mt-6 py-3 rounded-lg font-bold text-base flex items-center justify-center gap-2 transition-all"
        style={{
          background: "linear-gradient(135deg, #00d9ff 0%, #0099cc 100%)",
          color: "#000",
          boxShadow: "0 0 20px rgba(0,217,255,0.3)",
        }}
      >
        <Search className="w-4 h-4" />
        Поиск
      </motion.button>
    </motion.section>
  );
}
