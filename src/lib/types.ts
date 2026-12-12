export type UserRole = 'buyer' | 'seller' | 'admin';
export type ListingStatus = 'available' | 'reserved' | 'sold';
export type HogCategory = 'piglet' | 'fattener' | 'breeder' | 'sow' | 'boar';

export const MUNICIPALITY_NAME = 'Villareal';
export const PROVINCE_NAME = 'Samar';
export const DEFAULT_LOCATION = 'Villareal, Samar';

export interface Profile {
  id: string;
  full_name: string;
  phone?: string | null;
  role: UserRole;
  farm_name?: string | null;
  location?: string | null;
  avatar_url?: string | null;
  is_verified?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ListingImage {
  id: string;
  listing_id: string;
  image_url: string;
  sort_order: number;
  created_at?: string;
}

export interface Listing {
  id: string;
  seller_id: string;
  title: string;
  slug: string;
  description: string;
  breed: string;
  category: HogCategory;
  weight_kg: number;
  age_weeks: number;
  price: number;
  negotiable: boolean;
  quantity: number;
  province: string;
  city: string;
  barangay?: string | null;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  is_vaccinated: boolean;
  vaccine_details?: string | null;
  status: ListingStatus;
  views_count: number;
  created_at: string;
  updated_at?: string;
  seller?: Profile;
  images: string[];
}

export interface Message {
  id: string;
  listing_id?: string | null;
  sender_id: string;
  receiver_id: string;
  content: string;
  read_at?: string | null;
  created_at: string;
  sender?: Profile;
  receiver?: Profile;
  listing?: Listing;
}

export interface Report {
  id: string;
  listing_id: string;
  reported_by: string;
  reason: string;
  details?: string | null;
  resolved: boolean;
  created_at: string;
  listing?: Listing;
  reporter?: Profile;
}

export interface SearchFilters {
  query?: string;
  breed?: string;
  category?: string;
  province?: string;
  city?: string;
  barangay?: string;
  minPrice?: number;
  maxPrice?: number;
  minWeight?: number;
  maxWeight?: number;
  postedWithinDays?: number;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'weight_desc' | 'popular';
}

export const POPULAR_BREEDS = [
  'All Breeds',
  'Landrace',
  'Large White',
  'Duroc',
  'Native (Baboy Kalan/Damo)',
  'Pietrain',
  'Hampshire',
  'Berkshire',
  'F1 Cross',
] as const;

export const HOG_CATEGORIES: { id: HogCategory; label: string; tagalog: string }[] = [
  { id: 'piglet', label: 'Piglets / Weanlings', tagalog: 'Biik' },
  { id: 'fattener', label: 'Fatteners', tagalog: 'Pang-katay / Laman' },
  { id: 'breeder', label: 'Breeders', tagalog: 'Palahian' },
  { id: 'sow', label: 'Sows / Gilts', tagalog: 'Inahin / Dumalaga' },
  { id: 'boar', label: 'Boars / Studs', tagalog: 'Barako' },
];

// Complete 38 official PSA barangays of Villareal, Samar
export const VILLAREAL_BARANGAYS = [
  'All Barangays',
  'Banquil',
  'Bino-ongan',
  'Burabod',
  'Cambaguio',
  'Canmucat',
  'Central (Poblacion)',
  'Conant',
  'Guintarcan',
  'Himyangan',
  'Igot',
  'Inarumbacan',
  'Inasudlan',
  'Lam-awan',
  'Lamingao',
  'Lawa-an',
  'Macopa',
  'Mahayag',
  'Malonoy',
  'Mercado (Poblacion)',
  'Miramar (Poblacion)',
  'Nagcaduha',
  'Pacao',
  'Pacoyoy',
  'Pangpang',
  'Patag',
  'Plaridel',
  'Polangi',
  'San Andres',
  'San Fernando',
  'San Rafael (Buaya)',
  'San Roque',
  'Santa Rosa',
  'Santo Niño',
  'Soledad (Poblacion)',
  'Tayud (Poblacion)',
  'Tomabe',
  'Ulayan',
  'Villarosa (Poblacion)',
] as const;

// Kept as alias for backwards compatibility
export const MAJOR_PROVINCES = ['Samar'] as const;
