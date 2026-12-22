"use client";

import { useState } from "react";
import { POPULAR_BREEDS, VILLAREAL_BARANGAYS, SearchFilters } from "@/lib/types";
import {
  ChevronDown,
  RotateCcw,
  MapPin,
  LayoutGrid,
  Sprout,
  Scale,
  Award,
  ArrowUpDown,
  SlidersHorizontal,
} from "lucide-react";

interface FilterBarProps {
  filters: SearchFilters;
  onFilterChange: (newFilters: SearchFilters) => void;
  totalResults: number;
}

const SIMPLE_CATEGORIES = [
  { id: "all", label: "Lahat", sublabel: "Lahat ng baboy", icon: LayoutGrid },
  { id: "piglet", label: "Biik", sublabel: "Pang-alaga", icon: Sprout },
  { id: "fattener", label: "Pang-katay", sublabel: "Lechon at karne", icon: Scale },
  { id: "breeder", label: "Palahian", sublabel: "Inahin at barako", icon: Award },
];

export function FilterBar({ filters, onFilterChange, totalResults }: FilterBarProps) {
  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(filters.breed || filters.maxPrice)
  );
  const currentCategory = filters.category || "all";

  const handleCategorySelect = (categoryId: string) => {
    onFilterChange({
      ...filters,
      category: categoryId === "all" ? undefined : categoryId,
    });
  };

  const handleBarangaySelect = (barangay: string) => {
    onFilterChange({
      ...filters,
      barangay: barangay === "All Barangays" ? undefined : barangay,
    });
  };

  const handleBreedSelect = (breed: string) => {
    onFilterChange({
      ...filters,
      breed: breed === "All Breeds" ? undefined : breed,
    });
  };

  const handleMaxPriceChange = (raw: string) => {
    const val = Number(raw);
    onFilterChange({
      ...filters,
      maxPrice: raw && Number.isFinite(val) && val > 0 ? val : undefined,
    });
  };

  const handleSortSelect = (sortBy: string) => {
    onFilterChange({
      ...filters,
      sortBy: sortBy === "newest" ? undefined : (sortBy as SearchFilters["sortBy"]),
    });
  };

  const handleReset = () => {
    onFilterChange({});
  };

  const hasFilter = Boolean(
    filters.category ||
      (filters.barangay && filters.barangay !== "All Barangays") ||
      (filters.breed && filters.breed !== "All Breeds") ||
      filters.maxPrice ||
      filters.query ||
      (filters.sortBy && filters.sortBy !== "newest")
  );

  return (
    <div className="bg-white p-3.5 sm:p-6 rounded-2xl border border-slate-200 space-y-4 sm:space-y-5">
      {/* Category Selector */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
            Uri ng Baboy sa Villareal
          </span>
          <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
            <strong className="font-semibold text-slate-900">{totalResults}</strong>{" "}
            {totalResults === 1 ? "post" : "posts"}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
          {SIMPLE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = currentCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                aria-pressed={isSelected}
                className={`min-h-[52px] px-2.5 sm:px-4 py-2.5 sm:py-3 rounded-xl flex items-center gap-2 sm:gap-3 text-left border transition-colors duration-150 min-w-0 ${
                  isSelected
                    ? "bg-brand-700 text-white border-brand-700"
                    : "bg-[#FAFAFA] hover:bg-slate-100/80 text-slate-800 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 ${
                    isSelected
                      ? "bg-white/15 text-white"
                      : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-xs sm:text-sm leading-tight truncate">
                    {cat.label}
                  </div>
                  <div
                    className={`text-[11px] sm:text-xs truncate mt-0.5 ${
                      isSelected ? "text-emerald-100" : "text-slate-500"
                    }`}
                  >
                    {cat.sublabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Barangay Picker, Sort & Advanced Toggle */}
      <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 min-w-0">
          {/* Barangay Picker */}
          <div className="relative flex-1 sm:max-w-xs min-w-0">
            <MapPin
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={filters.barangay || "All Barangays"}
              onChange={(e) => handleBarangaySelect(e.target.value)}
              aria-label="Pumili ng Barangay sa Villareal, Samar"
              className="w-full h-11 appearance-none text-sm font-medium bg-[#FAFAFA] hover:bg-slate-100/70 border border-slate-200 rounded-lg pl-9 pr-8 text-slate-800 focus:bg-white focus:border-brand-700 focus:ring-0 transition-colors duration-150 cursor-pointer truncate"
            >
              <option value="All Barangays">Lahat ng Barangay (Villareal)</option>
              {VILLAREAL_BARANGAYS.filter((b) => b !== "All Barangays").map((b) => (
                <option key={b} value={b}>
                  Brgy. {b}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Sort Picker */}
          <div className="relative sm:w-52 min-w-0">
            <ArrowUpDown
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={filters.sortBy || "newest"}
              onChange={(e) => handleSortSelect(e.target.value)}
              aria-label="Ayusin ang mga resulta"
              className="w-full h-11 appearance-none text-sm font-medium bg-[#FAFAFA] hover:bg-slate-100/70 border border-slate-200 rounded-lg pl-9 pr-8 text-slate-800 focus:bg-white focus:border-brand-700 focus:ring-0 transition-colors duration-150 cursor-pointer truncate"
            >
              <option value="newest">Pinakabago</option>
              <option value="price_asc">Presyo: Mababa pataas</option>
              <option value="price_desc">Presyo: Mataas pababa</option>
              <option value="weight_desc">Pinakamabigat</option>
            </select>
            <ChevronDown
              className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold border transition-colors duration-150 ${
              showAdvanced || filters.breed || filters.maxPrice
                ? "bg-brand-50 text-brand-800 border-brand-200"
                : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lahi &amp; Budget</span>
          </button>

          {hasFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-semibold border border-slate-200 transition-colors duration-150 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>I-clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Breed & Budget Row */}
      {showAdvanced && (
        <div className="pt-4 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="filter-breed" className="block text-xs font-semibold text-slate-600">
              Lahi (Breed)
            </label>
            <div className="relative">
              <select
                id="filter-breed"
                value={filters.breed || "All Breeds"}
                onChange={(e) => handleBreedSelect(e.target.value)}
                className="w-full h-11 appearance-none text-sm font-medium bg-[#FAFAFA] hover:bg-slate-100/70 border border-slate-200 rounded-lg px-3.5 pr-9 text-slate-800 focus:bg-white focus:border-brand-700 focus:ring-0"
              >
                {POPULAR_BREEDS.map((b) => (
                  <option key={b} value={b}>
                    {b === "All Breeds" ? "Lahat ng Lahi" : b}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="filter-max-price" className="block text-xs font-semibold text-slate-600">
              Maximum na Budget bawat Ulo (PHP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-semibold">
                &#8369;
              </span>
              <input
                id="filter-max-price"
                type="number"
                min={500}
                step={500}
                value={filters.maxPrice || ""}
                onChange={(e) => handleMaxPriceChange(e.target.value)}
                placeholder="Hal. 5000"
                className="w-full h-11 pl-8 pr-3.5 text-sm font-medium bg-[#FAFAFA] focus:bg-white border border-slate-200 rounded-lg focus:border-brand-700 focus:ring-0 text-slate-900 tabular-nums"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
