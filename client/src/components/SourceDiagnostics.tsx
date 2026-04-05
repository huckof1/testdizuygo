import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";

function statusColor(status: string): string {
  switch (status) {
    case "ok": return "oklch(0.78 0.14 160)";
    case "partial": return "oklch(0.82 0.16 75)";
    case "fallback_sample": return "oklch(0.7 0.15 260)";
    case "failed": return "oklch(0.72 0.18 25)";
    default: return "oklch(0.5 0.02 250)";
  }
}

function statusLabelKey(status: string): string {
  switch (status) {
    case "ok": return "sourceStatusOk";
    case "partial": return "sourceStatusPartial";
    case "fallback_sample": return "sourceStatusFallbackSample";
    case "failed": return "sourceStatusFailed";
    default: return "sourceStatusUnknown";
  }
}

export default function SourceDiagnostics() {
  const { t, sourceDiagnostics, source, hasSearched } = useApp();

  const items = source === "all"
    ? sourceDiagnostics
    : sourceDiagnostics.filter((d) => d.source === source);

  if (!hasSearched || !items.length) return null;

  return (
    <div className="px-5 grid gap-3">
      <p className="eyebrow">{t("sourceDiagnosticsTitle")}</p>
      <div className="grid gap-2">
        {items.map((item) => {
          const color = statusColor(item.status);
          return (
            <motion.div
              key={item.source}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-3.5"
            >
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: color, boxShadow: `0 0 12px ${color}` }}
                  />
                  <span className="font-bold text-sm">{item.source.toUpperCase()}</span>
                </div>
                <span
                  className="px-2.5 py-1 rounded-full text-xs font-medium"
                  style={{
                    background: `color-mix(in oklch, ${color}, transparent 85%)`,
                    color,
                  }}
                >
                  {t(statusLabelKey(item.status))}
                </span>
              </div>
              <div className="relative z-10 mt-2 text-xs text-[oklch(0.55_0.02_250)]">
                {t("sourceFetched", { count: String(item.fetched_count ?? 0) })}
              </div>
              {item.note && (
                <p className="relative z-10 mt-1.5 text-xs font-mono text-[oklch(0.45_0.02_250)] break-all">
                  {item.note}
                </p>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
