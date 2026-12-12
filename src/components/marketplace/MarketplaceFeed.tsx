"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Listing, SearchFilters } from "@/lib/types";
import { MarketplaceService } from "@/lib/data/marketplace-service";
import { ListingCard } from "./ListingCard";
import { MinimalFilterBarSkeleton, FeedGridSkeleton } from "./ListingSkeletons";
import { RotateCcw, SearchX, Loader2 } from "lucide-react";

const FilterBar = dynamic(
  () => import("./FilterBar").then((mod) => mod.FilterBar),
  {
    loading: () => <MinimalFilterBarSkeleton />,
    ssr: true,
  }
);

interface MarketplaceFeedProps {
  initialListings: Listing[];
  initialFilters: SearchFilters;
}

export function MarketplaceFeed({ initialListings, initialFilters }: MarketplaceFeedProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [listings, setListings] = useState<Listing[]>(initialListings);
  const [loading, setLoading] = useState(false);

  // Sync state when URL searchParams change
  useEffect(() => {
    const urlFilters: SearchFilters = {
      query: searchParams.get("q") || undefined,
      breed: searchParams.get("breed") || undefined,
      category: searchParams.get("category") || undefined,
      barangay: searchParams.get("barangay") || undefined,
      minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
      maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
      minWeight: searchParams.get("minWeight") ? Number(searchParams.get("minWeight")) : undefined,
      maxWeight: searchParams.get("maxWeight") ? Number(searchParams.get("maxWeight")) : undefined,
      sortBy: (searchParams.get("sortBy") as SearchFilters["sortBy"]) || undefined,
    };
    setFilters(urlFilters);

    async function fetchFiltered() {
      setLoading(true);
      const data = await MarketplaceService.getListings(urlFilters);
      setListings(data);
      setLoading(false);
    }
    fetchFiltered();
  }, [searchParams]);

  const handleFilterChange = (newFilters: SearchFilters) => {
    setFilters(newFilters);

    const params = new URLSearchParams();
    if (newFilters.query) params.set("q", newFilters.query);
    if (newFilters.breed && newFilters.breed !== "All Breeds") params.set("breed", newFilters.breed);
    if (newFilters.category && newFilters.category !== "all") params.set("category", newFilters.category);
    if (newFilters.barangay && newFilters.barangay !== "All Barangays") {
      params.set("barangay", newFilters.barangay);
    }
    if (newFilters.minPrice) params.set("minPrice", String(newFilters.minPrice));
    if (newFilters.maxPrice) params.set("maxPrice", String(newFilters.maxPrice));
    if (newFilters.minWeight) params.set("minWeight", String(newFilters.minWeight));
    if (newFilters.maxWeight) params.set("maxWeight", String(newFilters.maxWeight));
    if (newFilters.sortBy && newFilters.sortBy !== "newest") params.set("sortBy", newFilters.sortBy);

    const qs = params.toString();
    router.push(qs ? `/?${qs}` : "/", { scroll: false });
  };

  return (
    <div className="space-y-6">
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        totalResults={listings.length}
      />

      {loading && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-brand-700" />
            <span>Hinahanap ang mga baboy sa Villareal, Samar...</span>
          </div>
          <FeedGridSkeleton count={6} />
        </div>
      )}

      {!loading && listings.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      )}

      {!loading && listings.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center max-w-md mx-auto my-8 space-y-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center mx-auto">
            <SearchX className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-slate-900">
              Walang nakitang baboy sa barangay o filter na ito
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Subukang pumili ng ibang barangay sa Villareal, Samar o i-reset ang mga filter upang makita ang lahat ng post.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleFilterChange({})}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold rounded-lg transition-colors duration-150"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Tingnan ang Lahat sa Villareal</span>
          </button>
        </div>
      )}
    </div>
  );
}
