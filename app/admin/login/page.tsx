"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Loader2, AlertCircle, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/admin";

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Incorrect password. Please try again.");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-[#0d2a1f]/95 border border-[#c9a961]/40 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl">
      {/* Brand Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#c9a961] to-[#9c7c3c] flex items-center justify-center text-[#092218] font-bold text-3xl shadow-xl shadow-[#c9a961]/10">
          ✦
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-wide text-[#e1c781]">
          Nakshatra Admin
        </h1>
        <p className="text-xs text-slate-300/80 mt-1.5 uppercase tracking-widest">
          Hotel &amp; Resort Content Management System
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#e1c781] mb-2">
            Master Admin Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full bg-black/40 border border-slate-700/80 focus:border-[#c9a961] rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-hidden transition shadow-inner"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !password}
          className="w-full mt-3 py-3.5 px-4 bg-gradient-to-r from-[#c9a961] via-[#d4b56f] to-[#b38e4a] hover:from-[#e1c781] hover:to-[#c9a961] text-[#092218] font-bold text-xs tracking-widest uppercase rounded-xl transition shadow-lg hover:shadow-[#c9a961]/20 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying Password…</span>
            </>
          ) : (
            <>
              <span>Log In to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-white/10 text-center">
        <p className="text-[11px] text-slate-400/70">
          Hotel Nakshatra &amp; Resort · Sanawad Road, Khargone
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#071f16] via-[#092218] to-[#04130d] text-slate-100">
      <Suspense fallback={<div className="text-xs text-[#c9a961] flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
