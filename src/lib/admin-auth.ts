// Server-only Owner Admin Authentication utilities (Edge + Node compatible via Web Crypto)

export const ADMIN_COOKIE_NAME = "baboyhub_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 4; // 4 hours

export interface AdminConfig {
  ownerEmail: string;
  accessPin: string;
  sessionSecret: string;
}

/**
 * Reads server-only admin env vars. Returns null (FAIL CLOSED) if any required secret is missing.
 */
export function getAdminConfig(): AdminConfig | null {
  const ownerEmail = (process.env.ADMIN_OWNER_EMAIL || "").trim().toLowerCase();
  const accessPin = (process.env.ADMIN_ACCESS_PIN || "").trim();
  const sessionSecret = (process.env.ADMIN_SESSION_SECRET || "").trim();

  if (!ownerEmail || !accessPin || !sessionSecret || sessionSecret.length < 16) {
    return null;
  }

  return { ownerEmail, accessPin, sessionSecret };
}

/**
 * Constant-time string comparison to prevent timing side-channel attacks.
 */
export function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);

  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;

  for (let i = 0; i < maxLen; i++) {
    const aByte = i < aBytes.length ? aBytes[i] : 0;
    const bByte = i < bBytes.length ? bBytes[i] : 0;
    diff |= aByte ^ bByte;
  }

  return diff === 0;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): string | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + "=".repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

async function hmacSign(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return bytesToHex(new Uint8Array(sigBuffer));
}

export async function createAdminSessionToken(
  ownerEmail: string,
  secret: string
): Promise<string> {
  const payloadObj = {
    email: ownerEmail.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SECONDS,
  };
  const encodedPayload = toBase64Url(JSON.stringify(payloadObj));
  const signature = await hmacSign(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined | null
): Promise<{ valid: boolean; email?: string }> {
  if (!token) return { valid: false };

  const config = getAdminConfig();
  if (!config) return { valid: false };

  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return { valid: false };

  const expectedSig = await hmacSign(encodedPayload, config.sessionSecret);
  if (!timingSafeEqual(providedSig, expectedSig)) {
    return { valid: false };
  }

  const decoded = fromBase64Url(encodedPayload);
  if (!decoded) return { valid: false };

  try {
    const parsed = JSON.parse(decoded) as { email?: string; exp?: number };
    const now = Math.floor(Date.now() / 1000);

    if (
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= now
    ) {
      return { valid: false };
    }

    // Must strictly match the single configured owner email
    if (!timingSafeEqual(parsed.email.toLowerCase(), config.ownerEmail)) {
      return { valid: false };
    }

    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}
