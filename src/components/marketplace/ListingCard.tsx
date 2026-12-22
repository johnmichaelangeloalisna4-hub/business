"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import dynamic from "next/dynamic";
import { Listing } from "@/lib/types";
import { formatCurrency, formatWeight } from "@/lib/utils";
import {
  MapPin,
  CheckCircle2,
  PhoneCall,
  Syringe,
  Scale,
  ArrowUpRight,
} from "lucide-react";
import { ModalLoadingFallback } from "./ListingSkeletons";

const ContactModal = dynamic(
  () => import("./ContactModal").then((mod) => mod.ContactModal),
  {
    ssr: false,
    loading: () => <ModalLoadingFallback />,
  }
);

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const [showContactModal, setShowContactModal] = useState(false);
  const primaryImage = listing.images[0] || "/images/pigs/landrace-piglets.jpg";

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case "piglet":
        return "Biik (Piglet)";
      case "fattener":
        return "Pang-katay";
      case "breeder":
      case "sow":
      case "boar":
        return "Palahian";
      default:
        return "Baboy";
    }
  };

  const categoryLabel = getCategoryLabel(listing.category);
  const detailUrl = `/listings/${listing.slug}`;
  const locationLabel = listing.barangay
    ? `Brgy. ${listing.barangay}, Villareal`
    : `${listing.city}, ${listing.province}`;

  return (
    <>
      <article className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-colors duration-150 flex flex-col overflow-hidden group">
        {/* Image Frame */}
        <Link
          href={detailUrl}
          className="relative block aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-200/80"
        >
          <Image
            src={primaryImage}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
            loading="lazy"
          />

          <div className="absolute top-3 left-3 z-10">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/95 text-slate-800 border border-slate-200/90 text-xs font-semibold">
              {categoryLabel}
            </span>
          </div>

          {listing.quantity > 1 && (
            <div className="absolute bottom-3 right-3 bg-[#0F172A]/85 text-white text-xs font-semibold px-2.5 py-1 rounded-md tabular-nums">
              {listing.quantity} heads
            </div>
          )}
        </Link>

        {/* Card Content */}
        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-2xl font-bold text-slate-900 tracking-[-0.02em] tabular-nums">
                {formatCurrency(listing.price)}
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded border shrink-0 ${
                  listing.negotiable
                    ? "bg-brand-50 text-brand-800 border-brand-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {listing.negotiable ? "Negotiable" : "Fixed price"}
              </span>
            </div>

            <Link href={detailUrl} className="block">
              <h3 className="font-semibold text-slate-900 group-hover:text-brand-700 text-base line-clamp-2 leading-snug transition-colors duration-150">
                {listing.title}
              </h3>
            </Link>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-slate-700 bg-[#FAFAFA] border border-slate-200 px-2.5 py-1 rounded-md tabular-nums">
                <Scale className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                {formatWeight(listing.weight_kg)}
              </span>

              <span
                className={`inline-flex items-center gap-1 font-medium px-2.5 py-1 rounded-md border ${
                  listing.is_vaccinated
                    ? "text-brand-800 bg-brand-50 border-brand-200"
                    : "text-slate-600 bg-[#FAFAFA] border-slate-200"
                }`}
              >
                <Syringe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {listing.is_vaccinated ? "May Bakuna" : "Malusog"}
              </span>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{locationLabel}</span>
              </div>

              <div className="flex items-center gap-2 text-slate-600">
                <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-[10px] flex items-center justify-center shrink-0">
                  {listing.seller?.full_name?.charAt(0) || "S"}
                </div>
                <span className="font-medium text-slate-800 truncate">
                  {listing.seller?.full_name || "Hog Raiser"}
                </span>
                {listing.seller?.is_verified && (
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-brand-600 shrink-0"
                    aria-label="Verified Raiser"
                  />
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowContactModal(true)}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm rounded-lg transition-colors duration-150"
            >
              <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Kontakin</span>
            </button>

            <Link
              href={detailUrl}
              aria-label={`Tingnan ang detalye ng ${listing.title}`}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 transition-colors duration-150"
            >
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>

      {showContactModal && (
        <ContactModal
          listing={listing}
          onClose={() => setShowContactModal(false)}
        />
      )}
    </>
  );
}
