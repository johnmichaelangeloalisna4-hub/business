"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldAlert,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  Lock,
  ArrowLeft,
} from "lucide-react";

export default function AdminUnlockPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, passcode }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(
          data.error || "Walang pahintulot. Ang pahinang ito ay para lamang sa may-ari."
        );
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMsg("Hindi makakonekta sa server. Pakisubukan muli.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#FAFAFA] flex items-center justify-center p-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-[#0F172A] text-white p-6 space-y-2 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-xl font-bold tracking-[-0.02em] text-white">
            Owner-Only Admin Access
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Restricted area. Tanging ang awtorisadong may-ari lamang ng BaboyHub Villareal ang maaaring pumasok dito.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleUnlock} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="owner-email"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Owner Email
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="owner-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@example.com"
                className="w-full h-11 pl-10 pr-3.5 text-sm bg-[#FAFAFA] focus:bg-white border border-slate-200 rounded-lg focus:border-brand-700 focus:ring-0 text-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="owner-passcode"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Private Admin Passcode
            </label>
            <div className="flex items-center rounded-lg border border-slate-200 bg-[#FAFAFA] focus-within:bg-white focus-within:border-brand-700 transition-colors duration-150">
              <span className="pl-3.5 text-slate-400 flex items-center shrink-0">
                <KeyRound className="w-4 h-4" aria-hidden="true" />
              </span>
              <input
                id="owner-passcode"
                type={showPasscode ? "text" : "password"}
                required
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="••••••••••••"
                className="flex-1 min-w-0 h-11 px-2.5 text-sm bg-transparent border-0 focus:ring-0 text-slate-900"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((prev) => !prev)}
                aria-label={showPasscode ? "Itago ang passcode" : "Ipakita ang passcode"}
                className="w-11 h-11 inline-flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-r-lg shrink-0"
              >
                {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors duration-150 disabled:opacity-50"
          >
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? "Sinusuri..." : "Unlock Admin Panel"}</span>
          </button>

          <div className="pt-2 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors duration-150"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Bumalik sa Marketplace</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
