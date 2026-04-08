import { motion } from "framer-motion";
import { MapPin, DollarSign, Home } from "lucide-react";

const spring = { type: "spring" as const, stiffness: 250, damping: 25 };

const MOCK_LISTINGS = [
  { id: 1, title: "Квартира 2-комнатная", city: "Алматы", price: "150,000", period: "месяц", rooms: 2 },
  { id: 2, title: "Студия в центре", city: "Астана", price: "120,000", period: "месяц", rooms: 1 },
  { id: 3, title: "Квартира 3-комнатная", city: "Алматы", price: "200,000", period: "месяц", rooms: 3 },
];

export default function ResultsPanel() {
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
          Результаты поиска
        </h2>
        <p className="text-xs text-white/50">Найдено {MOCK_LISTINGS.length} объявлений</p>
      </div>

      <div className="space-y-3">
        {MOCK_LISTINGS.map((listing, idx) => (
          <motion.div
            key={listing.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: idx * 0.1 }}
            whileHover={{ scale: 1.02 }}
            className="p-4 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
            style={{ backdropFilter: "blur(10px)" }}
          >
            <div className="space-y-2">
              <h3 className="font-bold text-white">{listing.title}</h3>
              
              <div className="flex items-center gap-4 text-xs text-white/70">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  {listing.city}
                </div>
                <div className="flex items-center gap-1">
                  <Home className="w-3 h-3 text-cyan-400" />
                  {listing.rooms} комн.
                </div>
              </div>

              <div className="flex items-baseline gap-1 pt-2 border-t border-white/5">
                <DollarSign className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-lg text-cyan-400">{listing.price}</span>
                <span className="text-xs text-white/50">/{listing.period}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full mt-6 py-3 rounded-lg font-bold text-base transition-all"
        style={{
          background: "rgba(255,255,255,0.05)",
          color: "#fff",
          border: "1px solid rgba(255,255,255,0.1)",
          backdropFilter: "blur(10px)",
        }}
      >
        Загрузить ещё
      </motion.button>
    </motion.section>
  );
}
