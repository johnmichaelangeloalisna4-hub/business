"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { UserRole } from "@/lib/types";
import { Lock, ShieldAlert, ArrowRight, Home } from "lucide-react";

interface RouteGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RouteGuard({ allowedRoles, children }: RouteGuardProps) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();

  if (isLoading) {
    return (
      <div className="min-h-[70vh] bg-[#FAFAFA] flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-center gap-3">
          <div className="w-4 h-4 border-2 border-brand-700 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-700">
            Sinusuri ang iyong account...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    const loginHref = `/auth/login?next=${encodeURIComponent(pathname || "/")}`;
    return (
      <div className="min-h-[75vh] bg-[#FAFAFA] flex items-center justify-center p-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-xl font-bold text-slate-900 tracking-[-0.02em]">
              Kailangan mag-login muna
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Para sa seguridad ng mga hog raiser at mamimili sa Villareal, Samar, kailangan ng naka-login na account upang ma-access ang pahinang ito.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Link
              href={loginHref}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition-colors duration-150"
            >
              <span>Mag-login</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold border border-slate-300 transition-colors duration-150"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-[75vh] bg-[#FAFAFA] flex items-center justify-center p-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-xl font-bold text-slate-900 tracking-[-0.02em]">
              Walang Pahintulot (Restricted Access)
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Naka-login ka bilang <strong className="text-slate-900 uppercase">{user.role}</strong>. Ang pahinang ito ay nakalaan lamang para sa mga awtorisadong{" "}
              <strong className="text-slate-900">{allowedRoles.join(" / ")}</strong> accounts.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Link
              href="/"
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition-colors duration-150"
            >
              <Home className="w-4 h-4" />
              <span>Bumalik sa Home</span>
            </Link>
            <Link
              href={`/auth/login?next=${encodeURIComponent(pathname || "/")}`}
              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold border border-slate-300 transition-colors duration-150"
            >
              Magpalit ng Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
