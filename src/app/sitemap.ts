import { MetadataRoute } from "next";
import { MarketplaceService } from "@/lib/data/marketplace-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://baboyhub.ph";
  const listings = await MarketplaceService.getListings();

  const barangays = [
    "central",
    "mercado",
    "guintarcan",
    "san-andres",
    "santa-rosa",
    "plaridel",
    "banquil",
    "tayud",
  ];

  const listingUrls: MetadataRoute.Sitemap = listings.map((l) => ({
    url: `${siteUrl}/listings/${l.slug}`,
    lastModified: new Date(l.updated_at || l.created_at),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const barangayUrls: MetadataRoute.Sitemap = barangays.map((b) => ({
    url: `${siteUrl}/pigs-for-sale/${b}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}`,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/dashboard/listings/new`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/safety`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteUrl}/offline`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  return [...staticUrls, ...barangayUrls, ...listingUrls];
}
