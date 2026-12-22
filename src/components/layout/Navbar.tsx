"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  Plus,
  Search,
  ShieldCheck,
  MapPin,
  User,
  Menu,
  X,
  ShieldAlert,
  MessageSquare,
  LogOut,
  LogIn,
} from "lucide-react";

export function Navbar() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/?q=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push("/");
    }
    setMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    setMobileMenuOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      {/* Biosecurity & Anti-Scam Utility Bar */}
      <div className="bg-[#0F172A] text-slate-300 text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-1.5 sm:gap-2 text-center flex-wrap">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 hidden sm:block" aria-hidden="true" />
          <p className="leading-snug">
            <span className="font-semibold text-white">Villareal, Samar:</span>{" "}
            <span className="hidden sm:inline">
              Huwag mag-downpayment bago personal na makita ang baboy. Humingi ng VHC.
            </span>
            <span className="sm:hidden">Suriin muna ang baboy bago magbayad.</span>
          </p>
          <Link
            href="/safety"
            className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-2 shrink-0"
          >
            Safety Guide
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand wordmark */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group rounded-lg focus-visible:outline-offset-4"
          >
            <div className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/icons/icon-192x192.png"
                alt="BaboyHub"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-bold tracking-[-0.02em] text-slate-900 group-hover:text-brand-700 transition-colors duration-150">
                  Baboy<span className="text-brand-700">Hub</span>
                </span>
                <span className="text-[11px] font-medium text-brand-800 border border-brand-200 bg-brand-50 px-1.5 py-0.5 rounded">
                  Villareal
                </span>
              </div>
              <span className="text-[11px] text-slate-500 hidden sm:block leading-none mt-0.5">
                Villareal, Samar
              </span>
            </div>
          </Link>

          {/* Desktop search bar */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="hidden lg:flex flex-1 max-w-md items-center relative"
          >
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Maghanap ng biik, lahi, o barangay sa Villareal..."
              aria-label="Maghanap ng baboy sa Villareal, Samar"
              className="w-full h-11 pl-10 pr-24 text-sm bg-[#FAFAFA] hover:bg-slate-100/70 focus:bg-white text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-200 focus:border-brand-700 focus:ring-0 transition-colors duration-150"
            />
            <button
              type="submit"
              className="absolute right-1.5 h-8 px-3.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-md transition-colors duration-150"
            >
              Hanapin
            </button>
          </form>

          {/* Desktop actions: Ghost -> Secondary -> Primary */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-2">
            <Link
              href="/safety"
              className="h-10 px-3 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1.5 transition-colors duration-150"
            >
              <ShieldCheck className="w-4 h-4 text-brand-700" aria-hidden="true" />
              <span>Safety</span>
            </Link>

            {user ? (
              <>
                <Link
                  href={user.role === "admin" ? "/admin" : "/dashboard"}
                  className="h-10 px-3.5 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 inline-flex items-center gap-2 transition-colors duration-150"
                >
                  <User className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span className="max-w-[110px] truncate">
                    {user.full_name.split(" ")[0]}
                  </span>
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                    {user.role}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Mag-logout"
                  title="Mag-logout"
                  className="h-10 w-10 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 inline-flex items-center justify-center transition-colors duration-150"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                href="/auth/login"
                className="h-10 px-3.5 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 inline-flex items-center gap-1.5 transition-colors duration-150"
              >
                <LogIn className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>Mag-login</span>
              </Link>
            )}

            <Link
              href="/dashboard/listings/new"
              className="h-10 px-4 rounded-lg text-sm font-semibold text-white bg-brand-700 hover:bg-brand-800 inline-flex items-center gap-1.5 transition-colors duration-150"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Magbenta</span>
            </Link>
          </nav>

          {/* Mobile 44px touch target */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="w-11 h-11 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors duration-150"
              aria-label="Buksan ang paghahanap at menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile collapsed drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-200 space-y-4">
            <form onSubmit={handleSearchSubmit} role="search" className="relative flex gap-2">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Maghanap ng biik o barangay..."
                  className="w-full h-11 pl-9 pr-2.5 text-sm bg-[#FAFAFA] text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-200 focus:bg-white focus:border-brand-700 focus:ring-0"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="h-11 px-3.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold rounded-lg transition-colors duration-150 shrink-0"
              >
                Hanapin
              </button>
            </form>

            {user && (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-brand-50/70 border border-brand-200 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{user.full_name}</p>
                  <p className="text-brand-800 uppercase font-medium">{user.role}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[36px] px-3 rounded-md bg-white border border-slate-200 text-rose-700 font-semibold inline-flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/safety"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#FAFAFA] border border-slate-200 text-slate-800 text-sm font-medium hover:bg-slate-100 transition-colors duration-150"
              >
                <ShieldCheck className="w-4 h-4 text-brand-700 shrink-0" />
                <span>Safety Guide</span>
              </Link>
              <Link
                href="/#barangays"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#FAFAFA] border border-slate-200 text-slate-800 text-sm font-medium hover:bg-slate-100 transition-colors duration-150"
              >
                <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Mga Barangay</span>
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#FAFAFA] border border-slate-200 text-slate-800 text-sm font-medium hover:bg-slate-100 transition-colors duration-150"
              >
                <User className="w-4 h-4 text-brand-700 shrink-0" />
                <span>Dashboard</span>
              </Link>
              {user ? (
                <Link
                  href={user.role === "admin" ? "/admin" : "/messages"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#FAFAFA] border border-slate-200 text-slate-800 text-sm font-medium hover:bg-slate-100 transition-colors duration-150"
                >
                  <MessageSquare className="w-4 h-4 text-brand-700 shrink-0" />
                  <span>{user.role === "admin" ? "Admin Panel" : "Mensahe"}</span>
                </Link>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800 transition-colors duration-150"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>Mag-login</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
