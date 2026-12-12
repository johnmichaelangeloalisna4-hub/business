import { Metadata } from "next";
import { MarketplaceService } from "@/lib/data/marketplace-service";
import { VILLAREAL_BARANGAYS } from "@/lib/types";
import { ListingCard } from "@/components/marketplace/ListingCard";
import Link from "next/link";
import { MapPin, ChevronRight, Plus, ArrowLeft } from "lucide-react";

interface BarangayInfo {
  name: string;
  tagline: string;
  description: string;
}

const BARANGAYS_MAP: Record<string, BarangayInfo> = {
  central: {
    name: "Central (Poblacion)",
    tagline: "Sentro ng Kalakalan sa Villareal, Samar",
    description:
      "Direktang makipag-ugnayan sa mga hog raiser sa Brgy. Central (Poblacion), Villareal, Samar para sa malulusog na biik at fatteners.",
  },
  mercado: {
    name: "Mercado (Poblacion)",
    tagline: "Malapit sa Pamilihang Bayan ng Villareal",
    description:
      "Bumili ng ready-to-harvest fatteners, pang-lechon, at biik malapit sa Brgy. Mercado (Poblacion), Villareal, Samar.",
  },
  guintarcan: {
    name: "Guintarcan",
    tagline: "Commercial at Backyard Hog Farms",
    description:
      "Pangunahing pinagkukunan ng fatteners, gilts, at de-kalidad na alagang baboy sa Brgy. Guintarcan, Villareal, Samar.",
  },
  "san-andres": {
    name: "San Andres",
    tagline: "Native at Free-Range Baboy",
    description:
      "Organiko at matibay na native baboy at biik mula sa mga pamilyang nag-aalaga sa Brgy. San Andres, Villareal, Samar.",
  },
  "santa-rosa": {
    name: "Santa Rosa",
    tagline: "Breeder at Stud Genetics Hub",
    description:
      "Mga subok na barako, inahin, at magagandang lahi ng baboy sa Brgy. Santa Rosa, Villareal, Samar.",
  },
  plaridel: {
    name: "Plaridel",
    tagline: "Piglets at Weanlings",
    description:
      "Malalakas kumain na biik at Pietrain/Landrace cross weanlings mula sa Brgy. Plaridel, Villareal, Samar.",
  },
  banquil: {
    name: "Banquil",
    tagline: "F1 Gilts at Fatteners",
    description:
      "Magagandang palahian at ready-to-market fatteners sa Brgy. Banquil, Villareal, Samar.",
  },
  tayud: {
    name: "Tayud (Poblacion)",
    tagline: "Poblacion Backyard Hog Raisers",
    description:
      "Direktang bentahan ng biik at alagang baboy sa Brgy. Tayud (Poblacion), Villareal, Samar.",
  },
};

function resolveBarangay(slug: string): BarangayInfo {
  const key = slug.toLowerCase();
  if (BARANGAYS_MAP[key]) {
    return BARANGAYS_MAP[key];
  }

  const normalized = key.replace(/-/g, " ");
  const matchedOfficial = VILLAREAL_BARANGAYS.find(
    (b) => b !== "All Barangays" && b.toLowerCase().replace(/[^a-z0-9]+/g, " ").includes(normalized)
  );

  const displayName =
    matchedOfficial ||
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  return {
    name: displayName,
    tagline: "Lokal na Piggery sa Villareal, Samar",
    description: `Tingnan ang pinakabagong bentahan ng baboy at biik sa Brgy. ${displayName}, Villareal, Samar.`,
  };
}

interface PageProps {
  params: { region: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const brgy = resolveBarangay(params.region);
  const title = `Baboy at Biik for Sale sa Brgy. ${brgy.name}, Villareal, Samar`;
  const description = `Maghanap ng baboy, biik (piglets), fatteners, at breeders for sale sa Brgy. ${brgy.name}, Villareal, Samar. ${brgy.description}`;

  return {
    title,
    description,
    keywords: [
      `baboy for sale ${brgy.name} villareal samar`,
      `biik for sale ${brgy.name} villareal`,
      `piggery villareal samar`,
    ],
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default async function BarangayLandingPage({ params }: PageProps) {
  const brgy = resolveBarangay(params.region);

  const listings = await MarketplaceService.getListings({
    barangay: brgy.name,
  });

  const totalHeads = listings.reduce((sum, item) => sum + item.quantity, 0);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://baboyhub.ph";
  const canonicalUrl = `${siteUrl}/pigs-for-sale/${params.region}`;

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
        name: `Brgy. ${brgy.name}`,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-slate-500 flex items-center gap-1.5"
        >
          <Link href="/" className="hover:text-brand-700 transition-colors duration-150">
            Villareal, Samar
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span className="text-slate-900">Brgy. {brgy.name}</span>
        </nav>

        {/* Clean Asymmetric Barangay Header */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold">
              <MapPin className="w-3.5 h-3.5 text-brand-700" aria-hidden="true" />
              <span>Brgy. {brgy.name}, Villareal, Samar</span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.025em] text-slate-900 leading-tight">
                Baboy at Biik sa{" "}
                <span className="text-brand-700">Brgy. {brgy.name}</span>
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                {brgy.description}
              </p>
            </div>

            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                href="/dashboard/listings/new"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm transition-colors duration-150"
              >
                <Plus className="w-4 h-4" />
                <span>Mag-post sa Brgy. {brgy.name}</span>
              </Link>
              <Link
                href="/"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm border border-slate-300 transition-colors duration-150"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Lahat ng Barangay</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="bg-[#FAFAFA] border border-slate-200 rounded-xl p-4 space-y-1">
              <span className="text-xs font-medium text-slate-500 block">Active Posts</span>
              <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {listings.length}
              </span>
            </div>
            <div className="bg-[#FAFAFA] border border-slate-200 rounded-xl p-4 space-y-1">
              <span className="text-xs font-medium text-slate-500 block">Total Heads</span>
              <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {totalHeads}
              </span>
            </div>
            <div className="col-span-2 bg-[#FAFAFA] border border-slate-200 rounded-xl p-4">
              <span className="text-xs font-semibold text-slate-900 block">
                {brgy.tagline}
              </span>
              <span className="text-xs text-slate-500 block mt-0.5">
                Villareal, Samar &middot; Direktang ugnayan sa raiser
              </span>
            </div>
          </div>
        </section>

        {/* Listings Section */}
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-[-0.02em] tabular-nums">
                Mga Post sa Brgy. {brgy.name} ({listings.length})
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Direktang makipag-ugnayan sa mga lokal na hog raiser sa Villareal, Samar
              </p>
            </div>
          </div>

          {listings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 sm:p-12 text-center border border-slate-200 max-w-md mx-auto space-y-4">
              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center mx-auto">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-900">
                  Wala pang post sa Brgy. {brgy.name}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  May babuyan ka ba sa Brgy. {brgy.name}, Villareal, Samar? Maging unang mag-post nang libre.
                </p>
              </div>
              <Link
                href="/dashboard/listings/new"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold rounded-lg transition-colors duration-150"
              >
                <Plus className="w-4 h-4" />
                <span>Magbenta Ngayon</span>
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
