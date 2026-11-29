"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ExternalLink,
  LogOut,
  Sparkles,
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  // If on login page, render clean container
  if (pathname === "/admin/login") {
    return <div className="min-h-screen bg-[#071f16]">{children}</div>;
  }

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/login", { method: "DELETE" });
      router.push("/admin/login");
      router.refresh();
    } catch {
      window.location.href = "/admin/login";
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071f17] text-slate-100 flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-[#092218]/95 backdrop-blur-md border-b border-[#c9a961]/25 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#c9a961] to-[#9c7c3c] flex items-center justify-center text-[#092218] font-bold text-lg shadow-md">
            ✦
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-base sm:text-lg tracking-wide text-[#e1c781]">
                Nakshatra Admin
              </span>
              <span className="hidden sm:inline-block text-[10px] font-bold tracking-widest uppercase bg-[#c9a961]/15 text-[#c9a961] px-2 py-0.5 rounded-full border border-[#c9a961]/30">
                Live CMS
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">
              Hotel &amp; Resort, Khargone · Content &amp; Inventory Manager
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 hover:text-white border border-white/10 transition"
          >
            <span className="hidden sm:inline">View Website</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#c9a961]" />
          </a>

          <button
            onClick={handleSignOut}
            disabled={loggingOut}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-xs text-red-300 border border-red-500/30 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-4 px-6 text-center text-xs text-slate-500">
        Hotel Nakshatra &amp; Resort · Sanawad Road, Khargone MP · Powered by Supabase
      </footer>
    </div>
  );
}
