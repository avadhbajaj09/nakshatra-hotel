"use client";

import { useEffect, useState } from "react";
import { Sparkles, MessageCircle, X } from "lucide-react";

export function AnnouncementBanner() {
  const [data, setData] = useState<{ announcement: string; announcement_active: boolean } | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetch("/api/admin/cms", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.settings?.announcement_active) {
          setData(json.settings);
        }
      })
      .catch(() => {});
  }, []);

  if (!data?.announcement_active || !data.announcement || dismissed) {
    return null;
  }

  return (
    <div className="relative z-50 bg-gradient-to-r from-[#0b2b1f] via-[#123524] to-[#0b2b1f] border-b border-[#c9a961]/30 py-2 px-4 text-center text-[11px] sm:text-xs text-[#f5f1e8] shadow-md flex items-center justify-center gap-2">
      <Sparkles className="w-3.5 h-3.5 text-[#c9a961] shrink-0 animate-pulse" />
      <span className="font-medium tracking-wide">
        {data.announcement}
      </span>
      <a
        href="https://wa.me/919425088369?text=Hello%20Nakshatra%20Hotel%20%26%20Resort%2C%20I%20would%20like%20to%20connect%20with%20the%20manager%20regarding%20the%20special%20offer."
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 font-bold text-[#c9a961] hover:text-[#e1c781] underline ml-1 cursor-pointer"
      >
        <span>Chat on WhatsApp</span>
      </a>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
