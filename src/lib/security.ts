import { VILLAREAL_BARANGAYS } from "./types";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_FILE_BYTES = 8 * 1024 * 1024; // 8 MB raw before compression
export const MAX_LISTING_IMAGES = 6;

/**
 * Strips invisible control chars and clamps length.
 */
export function sanitizeText(value: string, maxLength = 500): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Strips non-digit characters for safe tel: / sms: links.
 */
export function sanitizePhoneForHref(phone?: string | null): string {
  if (!phone) return "";
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned.startsWith("+")
    ? "+" + cleaned.slice(1).replace(/\+/g, "")
    : cleaned.replace(/\+/g, "");
}

/**
 * Masks middle digits of a PH mobile number to deter scraper bots.
 * Example: "0917 842 1928" -> "0917 ••• ••28"
 */
export function maskPhoneNumber(phone?: string | null): string {
  if (!phone) return "09•• ••• ••••";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return "•••• ••••";
  const prefix = digits.slice(0, 4);
  const suffix = digits.slice(-2);
  return `${prefix} ••• ••${suffix}`;
}

/**
 * Validates standard Philippine mobile or landline formats.
 */
export function isValidPhilippinePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  // 09XXXXXXXXX (11 digits) or 639XXXXXXXXX (12 digits)
  return /^(09\d{9}|639\d{9})$/.test(digits);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Password policy: minimum 8 chars, at least 1 letter and 1 digit.
 */
export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "Ang password ay dapat hindi bababa sa 8 characters.";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Dapat may halong letra at numero ang password.";
  }
  return null;
}

/**
 * Validates that an image URL uses a safe protocol/domain (blocks SVG/JS injection).
 */
export function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/images/") || url.startsWith("/icons/")) {
    return !url.includes("..");
  }
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)) {
    return true;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    return (
      parsed.hostname === "images.unsplash.com" ||
      parsed.hostname.endsWith(".supabase.co")
    );
  } catch {
    return false;
  }
}

/**
 * Validates raw uploaded File before reading or compressing.
 */
export function validateImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return `"${file.name}": JPG, PNG, o WebP lamang ang pinapayagang litrato.`;
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return `"${file.name}": Masyadong malaki ang file (max 8MB bawat litrato).`;
  }
  return null;
}

export interface ListingValidationPayload {
  title: string;
  description: string;
  weightKg: number;
  ageWeeks: number;
  price: number;
  quantity: number;
  barangay: string;
  imagesCount: number;
}

export function validateListingInput(data: ListingValidationPayload): string | null {
  const title = sanitizeText(data.title, 160);
  const desc = sanitizeText(data.description, 3000);

  if (title.length < 5) {
    return "Ang pamagat ay dapat hindi bababa sa 5 characters.";
  }
  if (desc.length < 10) {
    return "Maglagay ng malinaw na paliwanag (hindi bababa sa 10 characters).";
  }
  if (!Number.isFinite(data.price) || data.price < 500 || data.price > 250000) {
    return "Ang presyo bawat ulo ay dapat nasa pagitan ng ₱500 at ₱250,000.";
  }
  if (!Number.isFinite(data.weightKg) || data.weightKg <= 0 || data.weightKg > 500) {
    return "Ang timbang ay dapat nasa pagitan ng 1 kg at 500 kg.";
  }
  if (!Number.isFinite(data.ageWeeks) || data.ageWeeks < 1 || data.ageWeeks > 260) {
    return "Ang edad ay dapat nasa pagitan ng 1 at 260 weeks.";
  }
  if (!Number.isFinite(data.quantity) || data.quantity < 1 || data.quantity > 500) {
    return "Ang dami ng ulo ay dapat 1 hanggang 500 lamang.";
  }
  const validBarangays = VILLAREAL_BARANGAYS.filter((b) => b !== "All Barangays");
  if (!validBarangays.includes(data.barangay as (typeof validBarangays)[number])) {
    return "Pumili ng opisyal na barangay sa Villareal, Samar.";
  }
  if (data.imagesCount > MAX_LISTING_IMAGES) {
    return `Hanggang ${MAX_LISTING_IMAGES} litrato lamang bawat post.`;
  }
  return null;
}

/**
 * Simple client-side rate limiter to prevent spam submissions.
 * Returns remaining cooldown seconds if throttled, or 0 if allowed.
 */
export function checkActionCooldown(actionKey: string, cooldownMs: number): number {
  if (typeof window === "undefined") return 0;
  const storageKey = `baboyhub_cd_${actionKey}`;
  try {
    const lastTs = Number(sessionStorage.getItem(storageKey) || "0");
    const elapsed = Date.now() - lastTs;
    if (lastTs > 0 && elapsed < cooldownMs) {
      return Math.ceil((cooldownMs - elapsed) / 1000);
    }
    sessionStorage.setItem(storageKey, String(Date.now()));
  } catch {
    // ignore storage errors
  }
  return 0;
}
