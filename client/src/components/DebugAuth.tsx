import { useState } from "react";
import { useApp } from "@/contexts/AppContext";

export default function DebugAuth() {
  const { t, tg, connectSubscriber } = useApp();
  const [key, setKey] = useState("");

  // Only show in browser mode (no Telegram WebApp)
  if (tg) return null;

  return (
    <div className="px-5 py-4">
      <div className="glass-panel p-4">
        <div className="relative z-10 grid gap-3">
          <label className="text-xs font-medium text-[oklch(0.6_0.02_250)]">
            {t("debugAuthLabel")}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              className="glass-input flex-1"
              placeholder={t("debugAuthPlaceholder")}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && key.trim()) {
                  connectSubscriber(key.trim());
                }
              }}
            />
            <button
              onClick={() => key.trim() && connectSubscriber(key.trim())}
              className="glass-btn glass-btn-primary px-5 text-sm"
            >
              {t("connect")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
