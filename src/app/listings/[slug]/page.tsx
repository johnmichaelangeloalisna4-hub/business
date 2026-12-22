import { Suspense } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MarketplaceService } from "@/lib/data/marketplace-service";
import { formatCurrency, formatWeight } from "@/lib/utils";
import { ListingGallery } from "@/components/marketplace/ListingGallery";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { FeedGridSkeleton } from "@/components/marketplace/ListingSkeletons";
import { ContactModalTrigger } from "./ContactModalTrigger";
import { ReportModalTrigger } from "./ReportModalTrigger";
import {
  MapPin,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Syringe,
  Layers,
  Phone,
  ArrowRight,
} from "lucide-react";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const listing = await MarketplaceService.getListingByIdOrSlug(params.slug);
  if (!listing) {
    return {
      title: "Hindi Nahanap ang Listing (Listing Not Found)",
      description: "Maaaring nabenta na o tinanggal ng nagbebenta ang post na ito.",
    };
  }

  const title = `${listing.breed} (${listing.category}) for Sale in ${listing.location} - ${formatCurrency(
    listing.price
  )}`;
  const description = `${listing.title}. Timbang: ${listing.weight_kg}kg, Edad: ${
    listing.age_weeks
  } linggo. ${listing.description.slice(0, 150)}...`;

  const primaryImage =
    listing.images[0] ||
    "https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=1200&q=80";

  return {
    title,
    description,
    keywords: [
      `${listing.breed} for sale villareal samar`,
      `pig for sale ${listing.barangay || "villareal"}`,
      `baboy for sale villareal samar`,
      `${listing.category} price samar`,
      listing.location,
    ],
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: primaryImage,
          width: 1200,
          height: 630,
          alt: listing.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [primaryImage],
    },
  };
}

export default async function ListingDetailPage({ params }: PageProps) {
  const listing = await MarketplaceService.getListingByIdOrSlug(params.slug);
  if (!listing) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://baboyhub.ph";
  const canonicalUrl = `${siteUrl}/listings/${listing.slug}`;
  const barangaySlug = (listing.barangay || "central")
    .toLowerCase()
    .replace(/\s*\(.*?\)\s*/g, "")
    .trim()
    .replace(/\s+/g, "-");

  const productJsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: listing.title,
    image: listing.images,
    description: listing.description,
    sku: listing.id,
    category: `Livestock > Swine > ${listing.category}`,
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: "PHP",
      price: listing.price,
      priceValidUntil: "2027-12-31",
      itemCondition: "https://schema.org/NewCondition",
      availability:
        listing.status === "available"
          ? "https://schema.org/InStock"
          : "https://schema.org/SoldOut",
      seller: {
        "@type": "Person",
        name: listing.seller?.full_name || "BaboyHub Villareal Verified Raiser",
      },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Villareal, Samar",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: listing.barangay ? `Brgy. ${listing.barangay}` : "Villareal, Samar",
        item: `${siteUrl}/pigs-for-sale/${barangaySlug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: listing.title,
        item: canonicalUrl,
      },
    ],
  };

  const statusBadge =
    listing.status === "available"
      ? "bg-brand-50 text-brand-800 border-brand-200"
      : listing.status === "reserved"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-rose-50 text-rose-800 border-rose-200";

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 text-xs font-medium text-slate-500 flex items-center gap-1.5 flex-wrap"
        >
          <Link href="/" className="hover:text-brand-700 transition-colors duration-150">
            Villareal, Samar
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <Link
            href={`/pigs-for-sale/${barangaySlug}`}
            className="hover:text-brand-700 transition-colors duration-150"
          >
            {listing.barangay ? `Brgy. ${listing.barangay}` : "Villareal"}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span className="text-slate-900 truncate max-w-[160px] sm:max-w-md">{listing.title}</span>
        </nav>

        {/* Main Asymmetric 12-Col Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Gallery, Specs, Location (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <ListingGallery images={listing.images} title={listing.title} />

            {/* Specifications Card */}
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-brand-700" aria-hidden="true" />
                  <span>Detalye at Katangian ng Baboy</span>
                </h2>
                <span
                  className={`text-[11px] font-semibold uppercase px-2.5 py-1 rounded-md border ${statusBadge}`}
                >
                  {listing.status}
                </span>
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-slate-200">
                  <dt className="text-xs text-slate-500">Lahi (Breed)</dt>
                  <dd className="font-semibold text-slate-900 text-sm mt-1">{listing.breed}</dd>
                </div>
                <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-slate-200">
                  <dt className="text-xs text-slate-500">Uri (Category)</dt>
                  <dd className="font-semibold text-slate-900 text-sm capitalize mt-1">
                    {listing.category}
                  </dd>
                </div>
                <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-slate-200">
                  <dt className="text-xs text-slate-500">Timbang</dt>
                  <dd className="font-semibold text-brand-700 text-sm tabular-nums mt-1">
                    {formatWeight(listing.weight_kg)}
                  </dd>
                </div>
                <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-slate-200">
                  <dt className="text-xs text-slate-500">Edad</dt>
                  <dd className="font-semibold text-slate-900 text-sm tabular-nums mt-1">
                    {listing.age_weeks} weeks
                  </dd>
                </div>
                <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-slate-200">
                  <dt className="text-xs text-slate-500">Available Stock</dt>
                  <dd className="font-semibold text-slate-900 text-sm tabular-nums mt-1">
                    {listing.quantity} heads
                  </dd>
                </div>
                <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-slate-200">
                  <dt className="text-xs text-slate-500">Barangay</dt>
                  <dd className="font-semibold text-slate-900 text-sm truncate mt-1">
                    {listing.barangay || "Villareal"}
                  </dd>
                </div>
              </dl>

              {/* Health & Vaccination Record */}
              <div className="bg-brand-50/70 border border-brand-200 rounded-xl p-4 flex items-start gap-3">
                <Syringe className="w-5 h-5 text-brand-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs space-y-1">
                  <h3 className="font-semibold text-brand-950 text-sm">
                    Bakuna at Pangangalaga
                  </h3>
                  <p className="text-brand-900 leading-relaxed">
                    {listing.is_vaccinated
                      ? `Kumpleto sa turok at deworming. Tala: ${
                          listing.vaccine_details || "Iron shots, Hog Cholera, Dewormed"
                        }.`
                      : "Pakitanong sa nagtitinda ang kasalukuyang tala ng bakuna at gamot."}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2 pt-1">
                <h3 className="text-sm font-bold text-slate-900">
                  Paliwanag mula sa Nagbebenta
                </h3>
                <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
                  {listing.description}
                </p>
              </div>
            </section>

            {/* Location & Biosecurity Area */}
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-700" aria-hidden="true" />
                  <span>Lokasyon ng Kulungan</span>
                </h2>
                <p className="text-sm text-slate-600">
                  {listing.barangay ? `Brgy. ${listing.barangay}, ` : ""}
                  Villareal, Samar
                </p>
              </div>

              <div className="p-5 bg-[#FAFAFA] rounded-xl border border-slate-200 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 text-brand-700 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">{listing.location}</p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Barangay lamang ang nakalathala para sa biosecurity ng kulungan. Direktang tawagan ang nagbebenta para sa eksaktong lokasyon sa Villareal, Samar.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Purchase & Seller Card (5 cols) */}
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-6">
              <div className="space-y-2 pb-5 border-b border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Presyo bawat ulo
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${
                      listing.negotiable
                        ? "text-brand-800 bg-brand-50 border-brand-200"
                        : "text-slate-600 bg-slate-100 border-slate-200"
                    }`}
                  >
                    {listing.negotiable ? "Negotiable" : "Fixed price"}
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-[-0.025em] tabular-nums">
                    {formatCurrency(listing.price)}
                  </span>
                  <span className="text-xs text-slate-500">/ head</span>
                </div>

                <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug pt-1">
                  {listing.title}
                </h1>
              </div>

              <div className="space-y-2.5">
                <ContactModalTrigger listing={listing} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${listing.seller?.phone?.replace(/[^0-9]/g, "") || "09178421928"}`}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold border border-slate-300 hover:border-slate-400 transition-colors duration-150"
                  >
                    <Phone className="w-3.5 h-3.5 text-brand-700 shrink-0" aria-hidden="true" />
                    <span>Direktang Tawag</span>
                  </a>

                  <ReportModalTrigger listing={listing} />
                </div>
              </div>

              <div className="pt-5 border-t border-slate-200 space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Tungkol sa Nagbebenta
                </h2>

                <div className="flex items-center gap-3.5 bg-[#FAFAFA] p-4 rounded-xl border border-slate-200">
                  <div className="w-12 h-12 rounded-xl bg-slate-200 text-slate-800 font-bold text-base flex items-center justify-center shrink-0 border border-slate-300 overflow-hidden">
                    {listing.seller?.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={listing.seller.avatar_url}
                        alt={listing.seller.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      listing.seller?.full_name?.charAt(0) || "S"
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {listing.seller?.full_name}
                      </h3>
                      {listing.seller?.is_verified && (
                        <CheckCircle2
                          className="w-4 h-4 text-brand-600 shrink-0"
                          aria-label="Verified Raiser"
                        />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 truncate">
                      {listing.seller?.farm_name}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      Miyembro mula {listing.seller?.created_at?.slice(0, 4) || "2023"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-semibold flex items-center gap-1.5 text-amber-950">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                  <span>Paalala sa Pagbili (Biosecurity)</span>
                </p>
                <p className="leading-relaxed text-amber-900/90">
                  Laging suriin nang personal ang baboy bago magbayad. Humingi ng kopya ng Municipal Agriculture / Vet permit ng Villareal kung ilalabas ng barangay.
                </p>
              </div>
            </div>
          </aside>
        </div>

        <Suspense
          fallback={
            <div className="mt-14 pt-10 border-t border-slate-200 space-y-6">
              <div className="h-6 w-64 bg-slate-200 rounded animate-pulse" />
              <FeedGridSkeleton count={3} />
            </div>
          }
        >
          <RelatedListingsSection
            currentId={listing.id}
            breed={listing.breed}
            barangay={listing.barangay}
          />
        </Suspense>
      </div>
    </div>
  );
}

async function RelatedListingsSection({
  currentId,
  breed,
  barangay,
}: {
  currentId: string;
  breed: string;
  barangay?: string | null;
}) {
  const relatedListings = await MarketplaceService.getRelatedListings(
    currentId,
    breed,
    barangay
  );

  if (relatedListings.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 pt-10 border-t border-slate-200 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-[-0.02em]">
            Iba pang baboy sa Villareal, Samar
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Kaugnay na lahing {breed} o malapit sa {barangay ? `Brgy. ${barangay}` : "Villareal"}
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 transition-colors duration-150"
        >
          <span>Tingnan lahat</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {relatedListings.map((item) => (
          <ListingCard key={item.id} listing={item} />
        ))}
      </div>
    </section>
  );
}
