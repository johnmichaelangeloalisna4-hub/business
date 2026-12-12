import { Listing, Message, Profile, Report, SearchFilters } from "@/lib/types";
import { MOCK_LISTINGS, MOCK_PROFILES, MOCK_MESSAGES, MOCK_REPORTS } from "./mock-data";
import { isSupabaseConfigured, supabase } from "../supabase/client";
import { isSafeImageUrl, sanitizeText } from "../security";

const STORAGE_KEY_LISTINGS = "baboyhub_listings_villareal_v3";
const STORAGE_KEY_MESSAGES = "baboyhub_messages_villareal_v3";
const STORAGE_KEY_REPORTS = "baboyhub_reports_villareal_v3";
const STORAGE_KEY_PROFILES = "baboyhub_profiles_villareal_v3";

function getLocalProfiles(): Profile[] {
  if (typeof window === "undefined") {
    return MOCK_PROFILES;
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY_PROFILES);
    if (saved) return JSON.parse(saved);
  } catch {
    // fallback
  }
  return MOCK_PROFILES;
}

function saveLocalProfiles(profiles: Profile[]) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(profiles));
    } catch {
      // ignore
    }
  }
}

function getLocalListings(): Listing[] {
  const profiles = getLocalProfiles();
  let listings = MOCK_LISTINGS;
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LISTINGS);
      if (saved) {
        listings = JSON.parse(saved);
      }
    } catch {
      // fallback
    }
  }
  // Hydrate latest seller verification status
  return listings.map((l) => {
    const freshSeller = profiles.find((p) => p.id === l.seller_id);
    return freshSeller ? { ...l, seller: freshSeller } : l;
  });
}

function saveLocalListings(listings: Listing[]) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY_LISTINGS, JSON.stringify(listings));
    } catch {
      // ignore
    }
  }
}

export const MarketplaceService = {
  async getListings(filters: SearchFilters = {}): Promise<Listing[]> {
    if (isSupabaseConfigured() && supabase) {
      try {
        let query = supabase
          .from("listings")
          .select(`
            *,
            seller:seller_id (*),
            images:listing_images (image_url, sort_order)
          `)
          .eq("status", "available");

        if (filters.breed && filters.breed !== "All Breeds") {
          query = query.ilike("breed", `%${filters.breed}%`);
        }
        if (filters.category && filters.category !== "all") {
          query = query.eq("category", filters.category);
        }
        if (filters.barangay && filters.barangay !== "All Barangays") {
          query = query.ilike("barangay", `%${filters.barangay}%`);
        }
        if (filters.province && filters.province !== "All Provinces") {
          query = query.ilike("province", `%${filters.province}%`);
        }
        if (filters.minPrice) {
          query = query.gte("price", filters.minPrice);
        }
        if (filters.maxPrice) {
          query = query.lte("price", filters.maxPrice);
        }
        if (filters.minWeight) {
          query = query.gte("weight_kg", filters.minWeight);
        }
        if (filters.maxWeight) {
          query = query.lte("weight_kg", filters.maxWeight);
        }
        if (filters.query) {
          query = query.textSearch("search_vector", sanitizeText(filters.query, 120));
        }

        if (filters.sortBy === "price_asc") {
          query = query.order("price", { ascending: true });
        } else if (filters.sortBy === "price_desc") {
          query = query.order("price", { ascending: false });
        } else if (filters.sortBy === "weight_desc") {
          query = query.order("weight_kg", { ascending: false });
        } else if (filters.sortBy === "popular") {
          query = query.order("views_count", { ascending: false });
        } else {
          query = query.order("created_at", { ascending: false });
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          return data.map((item) => ({
            ...item,
            images:
              item.images
                ?.map((img: { image_url: string }) => img.image_url)
                .filter((u: string) => isSafeImageUrl(u)) || [],
          }));
        }
      } catch (err) {
        console.warn("Supabase fetch error, using fallback dataset:", err);
      }
    }

    let results = [...getLocalListings()];

    if (filters.breed && filters.breed !== "All Breeds") {
      results = results.filter((l) =>
        l.breed.toLowerCase().includes(filters.breed!.toLowerCase())
      );
    }
    if (filters.category && filters.category !== "all") {
      results = results.filter((l) => l.category === filters.category);
    }
    if (filters.barangay && filters.barangay !== "All Barangays") {
      const targetBrgy = filters.barangay.toLowerCase();
      results = results.filter(
        (l) =>
          (l.barangay && l.barangay.toLowerCase().includes(targetBrgy)) ||
          l.location.toLowerCase().includes(targetBrgy)
      );
    }
    if (filters.province && filters.province !== "All Provinces") {
      results = results.filter((l) =>
        l.province.toLowerCase().includes(filters.province!.toLowerCase())
      );
    }
    if (filters.minPrice !== undefined) {
      results = results.filter((l) => l.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      results = results.filter((l) => l.price <= filters.maxPrice!);
    }
    if (filters.minWeight !== undefined) {
      results = results.filter((l) => l.weight_kg >= filters.minWeight!);
    }
    if (filters.maxWeight !== undefined) {
      results = results.filter((l) => l.weight_kg <= filters.maxWeight!);
    }
    if (filters.query) {
      const q = sanitizeText(filters.query, 120).toLowerCase();
      results = results.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.breed.toLowerCase().includes(q) ||
          (l.barangay && l.barangay.toLowerCase().includes(q)) ||
          l.location.toLowerCase().includes(q)
      );
    }

    if (filters.sortBy === "price_asc") {
      results.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === "price_desc") {
      results.sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === "weight_desc") {
      results.sort((a, b) => b.weight_kg - a.weight_kg);
    } else if (filters.sortBy === "popular") {
      results.sort((a, b) => b.views_count - a.views_count);
    } else {
      results.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    return results;
  },

  async getListingByIdOrSlug(idOrSlug: string): Promise<Listing | null> {
    const listings = getLocalListings();
    const found = listings.find((l) => l.id === idOrSlug || l.slug === idOrSlug);
    if (found) {
      found.views_count += 1;
      saveLocalListings(listings);
      return found;
    }
    return null;
  },

  async getRelatedListings(
    currentId: string,
    breed: string,
    barangay?: string | null
  ): Promise<Listing[]> {
    const listings = getLocalListings();
    const matches = listings.filter(
      (l) =>
        l.id !== currentId &&
        (l.breed.toLowerCase() === breed.toLowerCase() ||
          (barangay &&
            l.barangay &&
            l.barangay.toLowerCase() === barangay.toLowerCase()))
    );
    if (matches.length >= 3) {
      return matches.slice(0, 3);
    }
    const others = listings.filter(
      (l) => l.id !== currentId && !matches.some((m) => m.id === l.id)
    );
    return [...matches, ...others].slice(0, 3);
  },

  async getMyListings(sellerId = "seller-1"): Promise<Listing[]> {
    const listings = getLocalListings();
    return listings.filter((l) => l.seller_id === sellerId);
  },

  async getSellerProfiles(): Promise<Profile[]> {
    return getLocalProfiles().filter((p) => p.role === "seller");
  },

  async toggleSellerVerification(
    profileId: string,
    isVerified: boolean
  ): Promise<boolean> {
    const profiles = getLocalProfiles();
    const target = profiles.find((p) => p.id === profileId);
    if (!target) return false;
    target.is_verified = isVerified;
    saveLocalProfiles(profiles);
    return true;
  },

  async createListing(
    listingData: Omit<Listing, "id" | "created_at" | "views_count">
  ): Promise<Listing> {
    const current = getLocalListings();
    const profiles = getLocalProfiles();
    const safeImages = listingData.images.filter((img) => isSafeImageUrl(img));

    const newListing: Listing = {
      ...listingData,
      title: sanitizeText(listingData.title, 160),
      description: sanitizeText(listingData.description, 3000),
      vaccine_details: listingData.vaccine_details
        ? sanitizeText(listingData.vaccine_details, 300)
        : undefined,
      images:
        safeImages.length > 0
          ? safeImages
          : ["/images/pigs/landrace-piglets.jpg"],
      id: `listing-${Date.now()}`,
      created_at: new Date().toISOString(),
      views_count: 1,
      seller:
        profiles.find((p) => p.id === listingData.seller_id) || profiles[0],
    };

    const updated = [newListing, ...current];
    saveLocalListings(updated);
    return newListing;
  },

  async updateListingStatus(id: string, status: Listing["status"]): Promise<boolean> {
    const current = getLocalListings();
    const target = current.find((l) => l.id === id);
    if (target) {
      target.status = status;
      saveLocalListings(current);
      return true;
    }
    return false;
  },

  async deleteListing(id: string): Promise<boolean> {
    const current = getLocalListings();
    const updated = current.filter((l) => l.id !== id);
    saveLocalListings(updated);
    return true;
  },

  async getMessages(listingId?: string): Promise<Message[]> {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_MESSAGES);
        if (saved) {
          const list: Message[] = JSON.parse(saved);
          if (listingId) {
            return list.filter((m) => m.listing_id === listingId);
          }
          return list;
        }
      } catch {
        // fallback
      }
    }
    if (listingId) {
      return MOCK_MESSAGES.filter((m) => m.listing_id === listingId);
    }
    return MOCK_MESSAGES;
  },

  async sendMessage(
    listingId: string,
    content: string,
    senderId = "buyer-1",
    receiverId = "seller-1"
  ): Promise<Message> {
    const cleanContent = sanitizeText(content, 2000);
    const profiles = getLocalProfiles();
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      listing_id: listingId,
      sender_id: senderId,
      receiver_id: receiverId,
      content: cleanContent,
      created_at: new Date().toISOString(),
      sender: profiles.find((p) => p.id === senderId) || profiles[5],
    };

    if (typeof window !== "undefined") {
      const current = await this.getMessages();
      const updated = [...current, newMessage];
      try {
        localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }

    return newMessage;
  },

  async getReports(): Promise<Report[]> {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_REPORTS);
        if (saved) return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return MOCK_REPORTS;
  },

  async submitReport(
    listingId: string,
    reason: string,
    details?: string
  ): Promise<Report> {
    const listings = getLocalListings();
    const profiles = getLocalProfiles();
    const newReport: Report = {
      id: `rep-${Date.now()}`,
      listing_id: listingId,
      reported_by: "buyer-1",
      reason: sanitizeText(reason, 200),
      details: details ? sanitizeText(details, 1500) : undefined,
      resolved: false,
      created_at: new Date().toISOString(),
      listing: listings.find((l) => l.id === listingId),
      reporter: profiles[5],
    };

    if (typeof window !== "undefined") {
      const current = await this.getReports();
      const updated = [newReport, ...current];
      try {
        localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }
    return newReport;
  },

  async resolveReport(reportId: string): Promise<boolean> {
    if (typeof window !== "undefined") {
      const current = await this.getReports();
      const target = current.find((r) => r.id === reportId);
      if (target) {
        target.resolved = true;
        try {
          localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(current));
        } catch {
          // ignore
        }
        return true;
      }
    }
    return false;
  },
};
