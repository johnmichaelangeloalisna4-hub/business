"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MarketplaceService } from "@/lib/data/marketplace-service";
import { Listing, Profile, Report } from "@/lib/types";
import {
  ShieldAlert,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  UserCheck,
  UserX,
  Lock,
} from "lucide-react";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [ownerEmail, setOwnerEmail] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(true);
  const [reports, setReports] = useState<Report[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [sellers, setSellers] = useState<Profile[]>([]);
  const [reportFilter, setReportFilter] = useState<"all" | "pending" | "resolved">("all");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [repList, list, sellerList] = await Promise.all([
      MarketplaceService.getReports(),
      MarketplaceService.getListings(),
      MarketplaceService.getSellerProfiles(),
    ]);
    setReports(repList);
    setListings(list);
    setSellers(sellerList);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;

    async function verifyOwner() {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        if (!res.ok) {
          router.replace("/admin/unlock");
          return;
        }
        const data = await res.json();
        if (!data.authenticated) {
          router.replace("/admin/unlock");
          return;
        }
        if (active) {
          setOwnerEmail(data.email || "Owner");
          setVerifying(false);
          loadData();
        }
      } catch {
        router.replace("/admin/unlock");
      }
    }

    verifyOwner();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLockAdmin = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.replace("/");
    router.refresh();
  };

  const handleResolveReport = async (reportId: string) => {
    await MarketplaceService.resolveReport(reportId);
    loadData();
  };

  const handleDeleteListing = async (listingId: string) => {
    if (confirm("Alisin ang listing na ito sa platform dahil sa paglabag?")) {
      await MarketplaceService.deleteListing(listingId);
      loadData();
    }
  };

  const handleToggleVerify = async (profileId: string, nextState: boolean) => {
    await MarketplaceService.toggleSellerVerification(profileId, nextState);
    loadData();
  };

  if (verifying) {
    return (
      <div className="min-h-[70vh] bg-[#FAFAFA] flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-center gap-3">
          <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-700">
            Verifying owner session...
          </span>
        </div>
      </div>
    );
  }

  const resolvedCount = reports.filter((r) => r.resolved).length;
  const pendingCount = reports.filter((r) => !r.resolved).length;
  const verifiedSellersCount = sellers.filter((s) => s.is_verified).length;

  const filteredReports = reports.filter((r) => {
    if (reportFilter === "pending") return !r.resolved;
    if (reportFilter === "resolved") return r.resolved;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Flat Dark Console Header */}
        <section className="bg-[#0F172A] text-white rounded-2xl p-6 sm:p-8 border border-slate-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-white tracking-[-0.02em]">
                Villareal Moderation &amp; Admin Console
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Owner session verified:{" "}
                <span className="text-slate-200 font-medium">{ownerEmail}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
              Owner Only
            </span>

            <button
              type="button"
              onClick={handleLockAdmin}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm font-semibold transition-colors duration-150"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Lock &amp; Exit Admin</span>
            </button>
          </div>
        </section>

        {/* Tabular KPI Strip */}
        <section aria-label="Moderation statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-1.5">
            <span className="text-xs font-medium text-slate-500 block">
              Kabuuang Listings
            </span>
            <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums block">
              {listings.length}
            </span>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-1.5">
            <span className="text-xs font-medium text-slate-500 block">
              Verified Raisers
            </span>
            <span className="font-display text-2xl sm:text-3xl font-bold text-brand-700 tabular-nums block">
              {verifiedSellersCount}
              <span className="text-sm font-medium text-slate-400">/{sellers.length}</span>
            </span>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-1.5">
            <span className="text-xs font-medium text-slate-500 block">
              Naresolbang Ulat
            </span>
            <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums block">
              {resolvedCount}
            </span>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-1.5">
            <span className="text-xs font-medium text-slate-500 block">
              Pending Moderation
            </span>
            <span className="font-display text-2xl sm:text-3xl font-bold text-rose-700 tabular-nums block">
              {pendingCount}
            </span>
          </div>
        </section>

        {/* Reported Content Queue */}
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Ulat ng Komunidad (Reported Listings)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Suriin ang mga reklamo ukol sa maling presyo, scam, o biosecurity.
              </p>
            </div>

            <div className="grid grid-cols-3 sm:inline-flex items-center bg-[#FAFAFA] border border-slate-200 p-1 rounded-lg gap-1 w-full sm:w-auto">
              {(["all", "pending", "resolved"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setReportFilter(tab)}
                  className={`min-h-[44px] sm:min-h-[36px] px-3 text-xs font-semibold rounded-md capitalize transition-colors duration-150 ${
                    reportFilter === tab
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab === "all" ? "Lahat" : tab === "pending" ? "Pending" : "Resolved"}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-200">
            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Sinusuri ang moderation queue...
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-brand-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-900">
                  Walang ulat sa kategoryang ito
                </p>
                <p className="text-xs text-slate-500">
                  Malinis ang queue sa kasalukuyan.
                </p>
              </div>
            ) : (
              filteredReports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 hover:bg-[#FAFAFA] transition-colors duration-150"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded border ${
                          rep.resolved
                            ? "bg-brand-50 text-brand-800 border-brand-200"
                            : "bg-rose-50 text-rose-800 border-rose-200"
                        }`}
                      >
                        {rep.resolved ? "Naresolba" : "Pending Review"}
                      </span>
                      <span className="font-semibold text-sm text-slate-900">
                        {rep.reason}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600">
                      Listing:{" "}
                      <strong className="font-semibold text-slate-900">
                        {rep.listing?.title || rep.listing_id}
                      </strong>
                    </p>

                    {rep.details && (
                      <p className="text-xs text-slate-500 leading-relaxed">
                        &ldquo;{rep.details}&rdquo;
                      </p>
                    )}

                    <p className="text-xs text-slate-400 tabular-nums">
                      Iniulat ni {rep.reporter?.full_name || "Buyer"} &middot;{" "}
                      {rep.created_at.slice(0, 10)}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:flex sm:items-center gap-2 w-full lg:w-auto">
                    {!rep.resolved && (
                      <button
                        type="button"
                        onClick={() => handleResolveReport(rep.id)}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-brand-700 hover:bg-brand-800 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors duration-150"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Mark as Resolved</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteListing(rep.listing_id)}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-white hover:bg-rose-50 text-rose-700 text-xs sm:text-sm font-semibold rounded-lg border border-rose-200 transition-colors duration-150"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Tanggalin ang Post</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Seller Verification Management */}
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-700" aria-hidden="true" />
              <span>Seller Verification Directory (Villareal, Samar)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              I-verify lamang ang mga lehitimong hog raiser matapos masuri ang kanilang barangay at kulungan.
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {sellers.map((seller) => (
              <div
                key={seller.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#FAFAFA] transition-colors duration-150"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {seller.full_name}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                        seller.is_verified
                          ? "bg-brand-50 text-brand-800 border-brand-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {seller.is_verified ? "Verified" : "Unverified"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {seller.farm_name || "Backyard Farm"} &middot; {seller.location}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleVerify(seller.id, !seller.is_verified)}
                  className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors duration-150 w-full sm:w-auto ${
                    seller.is_verified
                      ? "bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border-slate-300 hover:border-rose-200"
                      : "bg-brand-700 hover:bg-brand-800 text-white border-brand-700"
                  }`}
                >
                  {seller.is_verified ? (
                    <>
                      <UserX className="w-4 h-4" />
                      <span>Alisin ang Verification</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>I-verify ang Seller</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
