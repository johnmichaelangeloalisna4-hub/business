"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { MarketplaceService } from "@/lib/data/marketplace-service";
import { Listing } from "@/lib/types";
import { formatCurrency, formatWeight } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { RouteGuard } from "@/components/auth/RouteGuard";
import {
  Plus,
  Eye,
  Trash2,
  ExternalLink,
  MessageSquare,
  PackageOpen,
  ShieldCheck,
  MapPin,
  Phone,
} from "lucide-react";

function DashboardContent() {
  const { user } = useAuth();
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  const sellerId = user?.role === "seller" ? user.id : "seller-1";

  const loadListings = useCallback(async () => {
    setLoading(true);
    const data = await MarketplaceService.getMyListings(sellerId);
    setMyListings(data);
    setLoading(false);
  }, [sellerId]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleStatusChange = async (id: string, status: Listing["status"]) => {
    await MarketplaceService.updateListingStatus(id, status);
    loadListings();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Sigurado ka bang nais mong tanggalin ang listing na ito?")) {
      await MarketplaceService.deleteListing(id);
      loadListings();
    }
  };

  const totalViews = myListings.reduce((sum, l) => sum + (l.views_count || 0), 0);
  const totalValue = myListings.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const totalHeads = myListings.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Clean Seller Profile Header */}
        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-slate-700 text-xl">
              {user?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar_url}
                  alt={user.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                user?.full_name?.charAt(0) || "S"
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-[-0.02em]">
                  {user?.full_name || "Mang Cardo Santos"}
                </h1>
                {user?.is_verified ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-700" aria-hidden="true" />
                    Verified Raiser
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                    Pending Verification
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600">
                {user?.farm_name || "Lokal na Babuyan"} &middot; Villareal, Samar
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1 tabular-nums">
                {user?.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    {user.phone}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  {user?.location || "Brgy. Central (Poblacion), Villareal, Samar"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <Link
              href="/messages"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm border border-slate-300 transition-colors duration-150"
            >
              <MessageSquare className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Mensahe</span>
            </Link>

            <Link
              href="/dashboard/listings/new"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm transition-colors duration-150"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Mag-post ng Baboy</span>
            </Link>
          </div>
        </section>

        {/* Asymmetric Bento Metrics Grid */}
        <section aria-label="Seller metrics" className="grid grid-cols-2 lg:grid-cols-12 gap-4">
          <div className="col-span-2 lg:col-span-5 bg-[#0F172A] text-white p-6 rounded-2xl border border-slate-800 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">
              Tinatayang Halaga ng Inventory
            </span>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] tabular-nums text-white">
              {formatCurrency(totalValue)}
            </p>
            <span className="text-xs text-slate-400 tabular-nums">
              Base sa {totalHeads} available heads sa {myListings.length} active posts
            </span>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
            <span className="text-xs font-medium text-slate-500">Aktibong Posts</span>
            <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-2">
              {myListings.length}
            </span>
            <span className="text-xs text-brand-700 font-medium mt-1">Live sa Villareal</span>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
            <span className="text-xs font-medium text-slate-500">Kabuuang Ulo</span>
            <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-2">
              {totalHeads}
            </span>
            <span className="text-xs text-slate-500 mt-1">Available heads</span>
          </div>

          <div className="col-span-2 lg:col-span-3 bg-white p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
            <span className="text-xs font-medium text-slate-500">Kabuuang Views</span>
            <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-2">
              {totalViews.toLocaleString("en-PH")}
            </span>
            <span className="text-xs text-slate-500 mt-1">Mula sa mga mamimili</span>
          </div>
        </section>

        {/* Manage Listings Panel */}
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Pamahalaan ang Aking mga Baboy
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                I-update ang status kapag may nagpa-reserve o nabenta na.
              </p>
            </div>
            <Link
              href="/dashboard/listings/new"
              className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 transition-colors duration-150"
            >
              <Plus className="w-4 h-4" />
              <span>Magdagdag ng Post</span>
            </Link>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Naglo-load ng iyong mga post...
            </div>
          ) : myListings.length === 0 ? (
            <div className="p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
                <PackageOpen className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-slate-900">
                  Wala ka pang na-post na baboy
                </p>
                <p className="text-sm text-slate-500">
                  Mag-post nang libre upang makita agad ng mga mamimili sa Villareal, Samar.
                </p>
              </div>
              <Link
                href="/dashboard/listings/new"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold rounded-lg transition-colors duration-150"
              >
                <Plus className="w-4 h-4" />
                <span>Mag-post ng Unang Baboy</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {myListings.map((item) => (
                <div
                  key={item.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 hover:bg-[#FAFAFA] transition-colors duration-150"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0 w-full lg:w-auto">
                    <div className="relative w-16 h-14 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                      <Image
                        src={item.images[0] || "/images/pigs/landrace-piglets.jpg"}
                        alt={item.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/listings/${item.slug}`}
                        className="font-semibold text-sm text-slate-900 hover:text-brand-700 transition-colors duration-150 block truncate"
                      >
                        {item.title}
                      </Link>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1 tabular-nums">
                        <span className="font-semibold text-slate-900">
                          {formatCurrency(item.price)}
                        </span>
                        <span className="text-slate-300">&middot;</span>
                        <span>{formatWeight(item.weight_kg)}</span>
                        <span className="text-slate-300">&middot;</span>
                        <span>{item.quantity} heads</span>
                        <span className="text-slate-300">&middot;</span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                          {item.views_count}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between sm:justify-end gap-2.5 w-full lg:w-auto">
                    <div
                      role="group"
                      aria-label={`Status ng ${item.title}`}
                      className="grid grid-cols-3 sm:inline-flex items-center bg-[#FAFAFA] border border-slate-200 p-1 rounded-lg gap-1 w-full sm:w-auto"
                    >
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item.id, "available")}
                        className={`min-h-[44px] sm:min-h-[36px] px-2 sm:px-3 text-xs font-semibold rounded-md transition-colors duration-150 ${
                          item.status === "available"
                            ? "bg-brand-700 text-white"
                            : "text-slate-600 hover:text-slate-900 hover:bg-white"
                        }`}
                      >
                        Available
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item.id, "reserved")}
                        className={`min-h-[44px] sm:min-h-[36px] px-2 sm:px-3 text-xs font-semibold rounded-md transition-colors duration-150 ${
                          item.status === "reserved"
                            ? "bg-amber-600 text-white"
                            : "text-slate-600 hover:text-slate-900 hover:bg-white"
                        }`}
                      >
                        Reserved
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item.id, "sold")}
                        className={`min-h-[44px] sm:min-h-[36px] px-2 sm:px-3 text-xs font-semibold rounded-md transition-colors duration-150 ${
                          item.status === "sold"
                            ? "bg-rose-700 text-white"
                            : "text-slate-600 hover:text-slate-900 hover:bg-white"
                        }`}
                      >
                        Sold
                      </button>
                    </div>

                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/listings/${item.slug}`}
                        className="w-11 h-11 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors duration-150"
                        title="Tingnan ang public listing"
                        aria-label={`Tingnan ang ${item.title}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="w-11 h-11 inline-flex items-center justify-center text-slate-500 hover:text-rose-700 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-colors duration-150"
                        title="Tanggalin ang post"
                        aria-label={`Tanggalin ang ${item.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function SellerDashboardPage() {
  return (
    <RouteGuard allowedRoles={["seller", "admin"]}>
      <DashboardContent />
    </RouteGuard>
  );
}
