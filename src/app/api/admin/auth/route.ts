import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  getAdminConfig,
  timingSafeEqual,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

// In-memory brute-force lockout per IP (5 failed attempts -> 15 min block)
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

interface AttemptRecord {
  count: number;
  lockedUntil: number;
}

const attemptStore = new Map<string, AttemptRecord>();

function getClientKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "local";
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const result = await verifyAdminSessionToken(token);

  if (!result.valid) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    email: result.email,
  });
}

export async function POST(req: NextRequest) {
  const config = getAdminConfig();
  if (!config) {
    return NextResponse.json(
      {
        error:
          "Admin access is locked. Configure ADMIN_OWNER_EMAIL, ADMIN_ACCESS_PIN, and ADMIN_SESSION_SECRET in server environment variables.",
      },
      { status: 503 }
    );
  }

  const clientKey = getClientKey(req);
  const now = Date.now();
  const record = attemptStore.get(clientKey);

  if (record && record.lockedUntil > now) {
    const minutesLeft = Math.ceil((record.lockedUntil - now) / 60000);
    return NextResponse.json(
      {
        error: `Masyadong maraming maling pagsubok. Naka-lock muna ng ${minutesLeft} minuto.`,
      },
      { status: 429 }
    );
  }

  let body: { email?: unknown; passcode?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const passcode = typeof body.passcode === "string" ? body.passcode.trim() : "";

  const emailMatch = timingSafeEqual(email, config.ownerEmail);
  const pinMatch = timingSafeEqual(passcode, config.accessPin);

  if (!emailMatch || !pinMatch) {
    const nextCount = (record?.count || 0) + 1;
    const isLocked = nextCount >= MAX_FAILED_ATTEMPTS;
    attemptStore.set(clientKey, {
      count: isLocked ? 0 : nextCount,
      lockedUntil: isLocked ? now + LOCKOUT_MS : 0,
    });

    const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - nextCount);
    return NextResponse.json(
      {
        error: isLocked
          ? "Naka-lock ng 15 minuto dahil sa paulit-ulit na maling pagsubok."
          : `Walang pahintulot. Mali ang owner email o passcode (${remaining} attempts remaining).`,
      },
      { status: 401 }
    );
  }

  // Successful owner verification -> clear attempts and issue HttpOnly signed session cookie
  attemptStore.delete(clientKey);
  const token = await createAdminSessionToken(config.ownerEmail, config.sessionSecret);

  const response = NextResponse.json({
    authenticated: true,
    email: config.ownerEmail,
  });

  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
