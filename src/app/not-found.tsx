import Link from "next/link";
import { SearchX, Home, ShieldCheck } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-[75vh] bg-[#FAFAFA] flex items-center justify-center p-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
        <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center">
          <SearchX className="w-6 h-6" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 tabular-nums">
            Error 404
          </span>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-[-0.02em]">
            Hindi nahanap ang pahina
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Maaaring nabenta na ang baboy, tinanggal na ang post, o mali ang link na iyong binuksan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Link
            href="/"
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition-colors duration-150"
          >
            <Home className="w-4 h-4" />
            <span>Bumalik sa Home</span>
          </Link>
          <Link
            href="/safety"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold border border-slate-300 transition-colors duration-150"
          >
            <ShieldCheck className="w-4 h-4 text-brand-700" />
            <span>Safety Guide</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
