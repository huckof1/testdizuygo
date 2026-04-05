import { motion } from "framer-motion";
import { Activity, CheckCircle, AlertTriangle, XCircle, HelpCircle } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

const STATUS_CONFIG: Record<string, { icon: typeof CheckCircle; color: string; bg: string }> = {
  ok: { icon: CheckCircle, color: "oklch(0.82 0.14 160)", bg: "oklch(0.78 0.14 160 / 10%)" },
  partial: { icon: AlertTriangle, color: "oklch(0.82 0.16 75)", bg: "oklch(0.82 0.16 75 / 10%)" },
  fallback_sample: { icon: AlertTriangle, color: "oklch(0.82 0.16 75)", bg: "oklch(0.82 0.16 75 / 10%)" },
  failed: { icon: XCircle, color: "oklch(0.72 0.18 25)", bg: "oklch(0.72 0.18 25 / 10%)" },
};

function statusLabelKey(status: string): string {
  switch (status) {
    case "ok": return "sourceStatusOk";
    case "partial": return "sourceStatusPartial";
    case "fallback_sample": return "sourceStatusFallbackSample";
    case "failed": return "sourceStatusFailed";
    default: return "sourceStatusUnknown";
  }
}

const spring = { type: "spring" as const, stiffness: 250, damping: 25 };

export default function SourceDiagnostics() {
  const { t, sourceDiagnostics, source, hasSearched } = useApp();

  const items = source === "all"
    ? sourceDiagnostics
    : sourceDiagnostics.filter((d) => d.source === source);

  if (!hasSearched || !items.length) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        className="glass-panel p-8 text-center"
      >
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Activity className="w-8 h-8 text-[oklch(0.35_0.01_260)]" />
          <p className="text-sm text-[oklch(0.5_0.015_260)]">{t("noDiagnostics")}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Activity className="w-4 h-4 text-[oklch(0.82_0.16_75)]" />
        <h3 className="text-sm font-bold">{t("sourceDiagnosticsTitle")}</h3>
      </div>

      {items.map((diag, i) => {
        const cfg = STATUS_CONFIG[diag.status] || { icon: HelpCircle, color: "oklch(0.5 0.015 260)", bg: "oklch(1 0 0 / 4%)" };
        const Icon = cfg.icon;

        return (
          <motion.div
            key={diag.source}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: i * 0.06 }}
            className="glass-panel p-4"
          >
            <div className="relative z-10 flex items-center gap-3">
              <div
                className="p-2 rounded-xl flex-shrink-0"
                style={{ background: cfg.bg }}
              >
                <Icon className="w-4 h-4" style={{ color: cfg.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm">{diag.source.toUpperCase()}</h4>
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{ background: cfg.bg, color: cfg.color }}
                  >
                    {t(statusLabelKey(diag.status))}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[oklch(0.5_0.015_260)] font-mono">
                  {t("sourceFetched", { count: String(diag.fetched_count ?? 0) })}
                </p>
                {diag.note && (
                  <p className="mt-1 text-xs text-[oklch(0.45_0.01_260)] font-mono break-all">{diag.note}</p>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
