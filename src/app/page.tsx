import { Suspense } from "react";
import dynamic from "next/dynamic";
import { MarketplaceService } from "@/lib/data/marketplace-service";
import { SearchFilters } from "@/lib/types";
import { FeedGridSkeleton } from "@/components/marketplace/ListingSkeletons";
import Link from "next/link";
import {
  CheckCircle2,
  Plus,
  Search,
  ShieldCheck,
  PhoneCall,
  MapPin,
} from "lucide-react";

const MarketplaceFeed = dynamic(
  () => import("@/components/marketplace/MarketplaceFeed").then((mod) => mod.MarketplaceFeed),
  {
    loading: () => <FeedGridSkeleton count={6} />,
    ssr: true,
  }
);

interface PageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function HomePage({ searchParams }: PageProps) {
  const query = typeof searchParams.q === "string" ? searchParams.q : undefined;
  const breed = typeof searchParams.breed === "string" ? searchParams.breed : undefined;
  const category = typeof searchParams.category === "string" ? searchParams.category : undefined;
  const barangay = typeof searchParams.barangay === "string" ? searchParams.barangay : undefined;
  const minPrice = searchParams.minPrice ? Number(searchParams.minPrice) : undefined;
  const maxPrice = searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined;
  const minWeight = searchParams.minWeight ? Number(searchParams.minWeight) : undefined;
  const maxWeight = searchParams.maxWeight ? Number(searchParams.maxWeight) : undefined;
  const sortBy =
    typeof searchParams.sortBy === "string"
      ? (searchParams.sortBy as SearchFilters["sortBy"])
      : undefined;

  const filters: SearchFilters = {
    query,
    breed,
    category,
    barangay,
    minPrice,
    maxPrice,
    minWeight,
    maxWeight,
    sortBy,
  };

  const initialListings = await MarketplaceService.getListings(filters);

  const totalHeads = initialListings.reduce((sum, item) => sum + item.quantity, 0);
  const vaccinatedCount = initialListings.filter((item) => item.is_vaccinated).length;
  const activeBarangays = new Set(
    initialListings.map((item) => item.barangay).filter(Boolean)
  ).size;

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Asymmetric Editorial Split Hero */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left 7 Cols: Value Proposition & Primary Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-600" aria-hidden="true" />
                <span>Villareal, Samar</span>
                <span className="text-brand-300">/</span>
                <span className="text-brand-700 font-medium">Lokal na Kalakalan</span>
              </div>

              <div className="space-y-3">
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.12] text-slate-900">
                  Bili at benta ng <span className="text-brand-700">baboy at biik</span> sa Villareal, Samar.
                </h1>
                <p className="text-slate-600 text-base leading-relaxed max-w-2xl">
                  Madaling makipag-ugnayan sa mga subok na nag-aalaga ng baboy sa lahat ng barangay ng Villareal, Samar. Walang ahente at walang komisyon—direktang tawag o SMS.
                </p>
              </div>

              {/* Action Hierarchy: Primary + Secondary */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <a
                  href="#listings"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition-colors duration-150"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Maghanap ng Baboy</span>
                </a>
                <Link
                  href="/dashboard/listings/new"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold border border-slate-300 hover:border-slate-400 transition-colors duration-150"
                >
                  <Plus className="w-4 h-4 text-brand-700" aria-hidden="true" />
                  <span>Mag-post ng Baboy (Libre)</span>
                </Link>
              </div>

              {/* Restrained Trust Metadata */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
                  Diretso sa kulungan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
                  May tala ng bakuna
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <PhoneCall className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
                  Direktang tawag o text
                </span>
              </div>
            </div>

            {/* Right 5 Cols: Purposeful Bento Market Snapshot */}
            <div className="lg:col-span-5 min-w-0">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 bg-[#FAFAFA] border border-slate-200 rounded-2xl p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-medium text-slate-500 block">
                      Available na Ulo sa Villareal
                    </span>
                    <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums tracking-[-0.02em]">
                      {totalHeads.toLocaleString("en-PH")}{" "}
                      <span className="text-sm sm:text-base font-medium text-slate-500">heads</span>
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold tabular-nums shrink-0">
                    {initialListings.length} active posts
                  </span>
                </div>

                <div className="bg-[#FAFAFA] border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-1.5 min-w-0">
                  <span className="text-xs font-medium text-slate-500 block truncate">
                    May Bakuna
                  </span>
                  <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                    {vaccinatedCount}
                    <span className="text-sm font-medium text-slate-400">
                      /{initialListings.length}
                    </span>
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-500">Kumpleto sa record</p>
                </div>

                <div className="bg-[#FAFAFA] border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-1.5 min-w-0">
                  <span className="text-xs font-medium text-slate-500 flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-brand-700 shrink-0" aria-hidden="true" />
                    <span className="truncate">Aktibong Brgy.</span>
                  </span>
                  <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                    {activeBarangays}
                    <span className="text-sm font-medium text-slate-400">/38</span>
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-500 truncate">Villareal, Samar</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Marketplace Feed Section */}
      <section
        id="listings"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-24"
      >
        <Suspense fallback={<FeedGridSkeleton count={6} />}>
          <MarketplaceFeed initialListings={initialListings} initialFilters={filters} />
        </Suspense>
      </section>
    </div>
  );
}
