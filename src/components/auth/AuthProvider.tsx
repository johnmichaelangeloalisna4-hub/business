"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { Profile, UserRole, DEFAULT_LOCATION } from "@/lib/types";
import { MOCK_PROFILES } from "@/lib/data/mock-data";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import {
  isValidEmail,
  isValidPhilippinePhone,
  sanitizeText,
  validatePassword,
} from "@/lib/security";

const SESSION_KEY = "baboyhub_active_session_v1";

interface SignUpInput {
  fullName: string;
  phone: string;
  farmName?: string;
  barangay: string;
  role: "buyer" | "seller";
  email: string;
  password: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: Profile | null;
  isLoading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signInAsDemoRole: (role: UserRole) => Profile;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readDemoSession(): Profile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Profile;
    if (parsed && parsed.id && parsed.role) {
      return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return null;
}

function writeDemoSession(profile: Profile | null) {
  if (typeof window === "undefined") return;
  try {
    if (profile) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(profile));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isDemoMode = !isSupabaseConfigured();

  const fetchSupabaseProfile = useCallback(async (userId: string) => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (error || !data) return null;
    return data as Profile;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!isDemoMode && supabase) {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        const profile = await fetchSupabaseProfile(session.user.id);
        setUser(profile);
      } else {
        setUser(null);
      }
      return;
    }
    setUser(readDemoSession());
  }, [isDemoMode, fetchSupabaseProfile]);

  useEffect(() => {
    let active = true;

    async function init() {
      if (!isDemoMode && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user && active) {
          const profile = await fetchSupabaseProfile(session.user.id);
          if (active) setUser(profile);
        }
        if (active) setIsLoading(false);

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
          if (!active) return;
          if (nextSession?.user) {
            const profile = await fetchSupabaseProfile(nextSession.user.id);
            if (active) setUser(profile);
          } else {
            setUser(null);
          }
        });

        return () => {
          active = false;
          subscription.unsubscribe();
        };
      } else {
        const saved = readDemoSession();
        if (active) {
          setUser(saved);
          setIsLoading(false);
        }
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [isDemoMode, fetchSupabaseProfile]);

  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: "Maglagay ng wastong email address." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Hindi tama ang password (minimum 6 characters)." };
    }

    if (!isDemoMode && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error || !data.user) {
        return {
          ok: false,
          error: "Mali ang email o password. Pakisuri at subukan muli.",
        };
      }
      const profile = await fetchSupabaseProfile(data.user.id);
      setUser(profile);
      return { ok: true };
    }

    // Local Demo Session fallback (defaults to verified seller profile)
    const demoSeller: Profile = {
      ...MOCK_PROFILES[0],
      full_name:
        cleanEmail === "cardo@santosfarm.ph"
          ? MOCK_PROFILES[0].full_name
          : sanitizeText(cleanEmail.split("@")[0], 60),
    };
    writeDemoSession(demoSeller);
    setUser(demoSeller);
    return { ok: true };
  };

  const signUp = async (input: SignUpInput): Promise<AuthResult> => {
    const cleanName = sanitizeText(input.fullName, 100);
    const cleanPhone = sanitizeText(input.phone, 20);
    const cleanFarm = sanitizeText(input.farmName || "", 100);
    const cleanEmail = input.email.trim().toLowerCase();
    const location = `Brgy. ${sanitizeText(input.barangay, 80)}, ${DEFAULT_LOCATION}`;

    if (cleanName.length < 2) {
      return { ok: false, error: "Ilagay ang iyong buong pangalan." };
    }
    if (!isValidPhilippinePhone(cleanPhone)) {
      return {
        ok: false,
        error: "Maglagay ng wastong PH cellphone number (hal. 0917 123 4567).",
      };
    }
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: "Maglagay ng wastong email address." };
    }
    const pwdErr = validatePassword(input.password);
    if (pwdErr) {
      return { ok: false, error: pwdErr };
    }

    // Enforce buyer/seller only (never admin via self-registration)
    const safeRole: "buyer" | "seller" = input.role === "buyer" ? "buyer" : "seller";

    if (!isDemoMode && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: input.password,
        options: {
          data: {
            full_name: cleanName,
            phone: cleanPhone,
            role: safeRole,
            farm_name: safeRole === "seller" ? cleanFarm : null,
            location,
          },
        },
      });
      if (error || !data.user) {
        return {
          ok: false,
          error: error?.message || "Hindi matapos ang pag-rehistro. Subukan muli.",
        };
      }
      const profile = await fetchSupabaseProfile(data.user.id);
      if (profile) setUser(profile);
      return { ok: true };
    }

    const newDemoProfile: Profile = {
      id: safeRole === "seller" ? "seller-1" : "buyer-1",
      full_name: cleanName,
      phone: cleanPhone,
      role: safeRole,
      farm_name: safeRole === "seller" ? cleanFarm || "Lokal na Babuyan" : null,
      location,
      is_verified: false,
      created_at: new Date().toISOString(),
    };
    writeDemoSession(newDemoProfile);
    setUser(newDemoProfile);
    return { ok: true };
  };

  const signInAsDemoRole = (role: UserRole): Profile => {
    const profile =
      role === "admin"
        ? MOCK_PROFILES[6]
        : role === "buyer"
        ? MOCK_PROFILES[5]
        : MOCK_PROFILES[0];
    writeDemoSession(profile);
    setUser(profile);
    return profile;
  };

  const signOut = async () => {
    if (!isDemoMode && supabase) {
      await supabase.auth.signOut();
    }
    writeDemoSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isDemoMode,
        signIn,
        signUp,
        signInAsDemoRole,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
