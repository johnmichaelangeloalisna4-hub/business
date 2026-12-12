import Link from "next/link";
import { ShieldCheck, PhoneCall, Award, ArrowUpRight } from "lucide-react";

export function Footer() {
  const featuredBarangays = [
    { name: "Central (Poblacion)", slug: "central", desc: "Poblacion & Town Center" },
    { name: "Mercado (Poblacion)", slug: "mercado", desc: "Public Market & Trading" },
    { name: "Guintarcan", slug: "guintarcan", desc: "Commercial & Backyard Farms" },
    { name: "San Andres", slug: "san-andres", desc: "Native & Free-Range Hogs" },
    { name: "Santa Rosa", slug: "santa-rosa", desc: "Breeder & Stud Genetics" },
    { name: "Plaridel", slug: "plaridel", desc: "Piglets & Weanlings" },
    { name: "Banquil", slug: "banquil", desc: "Gilts & Fatteners" },
    { name: "Tayud (Poblacion)", slug: "tayud", desc: "Poblacion Hog Raisers" },
  ];

  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800 pt-12 pb-28 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Asymmetric Top Grid: Brand Standards + Villareal Barangay Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          {/* Left 4 cols */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icons/icon-192x192.png"
                  alt="BaboyHub"
                  className="w-7 h-7 rounded-md border border-slate-700"
                />
                <span className="font-display text-lg font-bold tracking-[-0.02em] text-white">
                  BaboyHub Villareal
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Eksklusibong online marketplace para sa mga hog raiser at mamimili sa 38 barangay ng Villareal, Samar.
              </p>
            </div>

            <ul className="space-y-3 border-t border-slate-800 pt-5">
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-white">Ligtas na Kalakalan</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Laging humingi ng Municipal Vet / VHC clearance bago ibiyahe ang baboy.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <PhoneCall className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-white">Direktang Tawag o SMS</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Walang middleman fee—direktang makipag-usap sa kapitbahay o lokal na raiser.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Award className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-white">Sari-saring Lahi</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Landrace, Large White, Duroc, Pietrain, at native Baboy Damo.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Right 8 cols: Villareal Barangay Directory */}
          <div id="barangays" className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Mga Barangay sa Villareal, Samar
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                Saklaw: 38 barangays
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {featuredBarangays.map((brgy) => (
                <Link
                  key={brgy.slug}
                  href={`/pigs-for-sale/${brgy.slug}`}
                  className="group min-h-[68px] p-3.5 rounded-xl bg-slate-900/50 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 transition-colors duration-150 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors duration-150 truncate">
                      Brgy. {brgy.name}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors duration-150 shrink-0" />
                  </div>
                  <span className="text-xs text-slate-400 line-clamp-1 mt-1">
                    {brgy.desc}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal & Navigation Row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-400">
          <p className="tabular-nums">
            &copy; {new Date().getFullYear()} BaboyHub &mdash; Villareal, Samar. All rights reserved.
          </p>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/" className="py-1 hover:text-white transition-colors duration-150">
              Home
            </Link>
            <Link href="/safety" className="py-1 text-emerald-400 hover:text-emerald-300 transition-colors duration-150">
              Safety Guide
            </Link>
            <Link href="/terms" className="py-1 hover:text-white transition-colors duration-150">
              Terms
            </Link>
            <Link href="/privacy" className="py-1 hover:text-white transition-colors duration-150">
              Privacy Policy
            </Link>
            <Link href="/dashboard/listings/new" className="py-1 hover:text-white transition-colors duration-150">
              Mag-post ng Ad
            </Link>
            <Link href="/dashboard" className="py-1 hover:text-white transition-colors duration-150">
              Dashboard
            </Link>
            <Link href="/messages" className="py-1 hover:text-white transition-colors duration-150">
              Mensahe
            </Link>
            <Link href="/admin" className="py-1 hover:text-white transition-colors duration-150">
              Moderation
            </Link>
            <Link href="/auth/login" className="py-1 hover:text-white transition-colors duration-150">
              Login
            </Link>
            <Link href="/offline" className="py-1 hover:text-white transition-colors duration-150">
              Offline Shell
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
