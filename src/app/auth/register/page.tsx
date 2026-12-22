"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { VILLAREAL_BARANGAYS, DEFAULT_LOCATION } from "@/lib/types";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  isValidEmail,
  isValidPhilippinePhone,
  sanitizeText,
  validatePassword,
} from "@/lib/security";
import {
  ArrowRight,
  ArrowLeft,
  MapPin,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  FileText,
  CheckCircle2,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();

  // Step 1 = Account details, Step 2 = Final Terms & Privacy Policy review
  const [step, setStep] = useState<1 | 2>(1);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [farmName, setFarmName] = useState("");
  const [barangay, setBarangay] = useState("Central (Poblacion)");
  const [role, setRole] = useState<"seller" | "buyer">("seller");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Step 2 explicit agreements
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleProceedToTerms = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (sanitizeText(fullName, 100).length < 2) {
      setErrorMsg("Ilagay ang iyong buong pangalan.");
      return;
    }
    if (!isValidPhilippinePhone(phone)) {
      setErrorMsg(
        "Maglagay ng wastong PH cellphone number (hal. 0917 123 4567)."
      );
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMsg("Maglagay ng wastong email address.");
      return;
    }
    const pwdErr = validatePassword(password);
    if (pwdErr) {
      setErrorMsg(pwdErr);
      return;
    }

    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!acceptedTerms || !acceptedPrivacy) {
      setErrorMsg(
        "Pakilagyan ng check ang parehong Terms of Service at Privacy Policy upang matapos ang paggawa ng account."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await signUp({
        fullName,
        phone,
        farmName,
        barangay,
        role,
        email,
        password,
      });
      if (!res.ok) {
        setErrorMsg(res.error || "Hindi natapos ang pag-rehistro.");
        return;
      }
      router.push(role === "seller" ? "/dashboard" : "/");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full h-11 px-3.5 text-sm bg-[#FAFAFA] hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-lg focus:border-brand-700 focus:ring-0 text-slate-900 placeholder:text-slate-400 transition-colors duration-150";

  return (
    <div className="min-h-[85vh] bg-[#FAFAFA] flex items-center justify-center p-4 py-10 sm:py-14">
      <div className="max-w-xl w-full bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-6">
        {/* Header & Step Progress Indicator */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="w-11 h-11 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/icons/icon-192x192.png"
                alt="BaboyHub"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold tabular-nums">
              <span
                className={`px-2 py-1 rounded-md border ${
                  step === 1
                    ? "bg-brand-50 text-brand-800 border-brand-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                1. Detalye
              </span>
              <span className="text-slate-300">/</span>
              <span
                className={`px-2 py-1 rounded-md border ${
                  step === 2
                    ? "bg-brand-50 text-brand-800 border-brand-200"
                    : "bg-slate-100 text-slate-500 border-slate-200"
                }`}
              >
                2. Terms &amp; Policy
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-slate-900 tracking-[-0.02em]">
              {step === 1
                ? "Gumawa ng BaboyHub Account"
                : "Huling Hakbang: Terms & Privacy Policy"}
            </h1>
            <p className="text-sm text-slate-500">
              {step === 1
                ? "Para sa mga hog raiser at mamimili sa Villareal, Samar."
                : "Pakibasa at kumpirmahin ang ating mga tuntunin bago tapusin ang iyong account."}
            </p>
          </div>
        </div>

        {/* STEP 1: Account Details */}
        {step === 1 && (
          <form onSubmit={handleProceedToTerms} className="space-y-4">
            {/* Role Choice */}
            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-1.5">
                Ikaw ba ay:
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <label
                  className={`min-h-[44px] px-3 py-2.5 rounded-lg border flex items-center justify-center text-sm font-semibold cursor-pointer transition-colors duration-150 ${
                    role === "seller"
                      ? "border-brand-700 bg-brand-50 text-brand-800"
                      : "border-slate-200 bg-[#FAFAFA] text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <input
                    type="radio"
                    name="user_role"
                    value="seller"
                    checked={role === "seller"}
                    onChange={() => setRole("seller")}
                    className="sr-only"
                  />
                  <span>Hog Raiser / Seller</span>
                </label>

                <label
                  className={`min-h-[44px] px-3 py-2.5 rounded-lg border flex items-center justify-center text-sm font-semibold cursor-pointer transition-colors duration-150 ${
                    role === "buyer"
                      ? "border-brand-700 bg-brand-50 text-brand-800"
                      : "border-slate-200 bg-[#FAFAFA] text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <input
                    type="radio"
                    name="user_role"
                    value="buyer"
                    checked={role === "buyer"}
                    onChange={() => setRole("buyer")}
                    className="sr-only"
                  />
                  <span>Mamimili / Buyer</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Buong Pangalan
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Hal. Cardo Santos"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="reg-phone"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Cellphone Number
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0917 123 4567"
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            {role === "seller" && (
              <div>
                <label
                  htmlFor="reg-farm"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Pangalan ng Farm o Kulungan
                </label>
                <input
                  id="reg-farm"
                  type="text"
                  maxLength={100}
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="Hal. Santos Backyard Swine Farm"
                  className={inputClass}
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="reg-barangay"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Barangay sa Villareal
                </label>
                <select
                  id="reg-barangay"
                  value={barangay}
                  onChange={(e) => setBarangay(e.target.value)}
                  className={inputClass}
                >
                  {VILLAREAL_BARANGAYS.filter((b) => b !== "All Barangays").map((b) => (
                    <option key={b} value={b}>
                      Brgy. {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Bayan at Probinsya
                </span>
                <div className="h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-100/80 text-slate-700 text-sm font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-700 shrink-0" aria-hidden="true" />
                  <span>{DEFAULT_LOCATION}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sample@email.ph"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Password (min. 8 chars)
                </label>
                <div className="flex items-center rounded-lg border border-slate-200 bg-[#FAFAFA] focus-within:bg-white focus-within:border-brand-700 transition-colors duration-150">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Letra + numero"
                    className="flex-1 min-w-0 h-11 px-3.5 text-sm bg-transparent border-0 focus:ring-0 text-slate-900 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Itago ang password" : "Ipakita ang password"}
                    className="w-11 h-11 inline-flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-r-lg shrink-0"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold rounded-lg transition-colors duration-150"
            >
              <span>Magpatuloy sa Terms &amp; Policy</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        )}

        {/* STEP 2: Final Terms of Service & Privacy Policy Agreement */}
        {step === 2 && (
          <form onSubmit={handleCompleteRegistration} className="space-y-5">
            {/* Compact Account Summary */}
            <div className="bg-[#FAFAFA] rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5 min-w-0">
                <p className="font-bold text-slate-900 text-sm truncate">{fullName}</p>
                <p className="text-slate-600 truncate">
                  Brgy. {barangay}, {DEFAULT_LOCATION} &middot;{" "}
                  <span className="tabular-nums">{phone}</span>
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-brand-50 border border-brand-200 text-brand-800 font-semibold uppercase text-[11px]">
                {role === "seller" ? "Hog Raiser" : "Buyer"}
              </span>
            </div>

            {/* Scrollable Terms & Privacy Policy Box */}
            <div className="rounded-xl border border-slate-200 bg-[#FAFAFA] overflow-hidden">
              <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-brand-700" />
                  <span>Buod ng Terms of Service &amp; Privacy Policy</span>
                </span>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <Link
                    href="/terms"
                    target="_blank"
                    className="text-brand-700 hover:underline"
                  >
                    Full Terms
                  </Link>
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="text-brand-700 hover:underline"
                  >
                    Full Privacy
                  </Link>
                </div>
              </div>

              <div className="p-4 max-h-52 overflow-y-auto space-y-3 text-xs text-slate-600 leading-relaxed">
                <div>
                  <p className="font-semibold text-slate-900">
                    1. Lokal na Kalakalan (Villareal, Samar Only)
                  </p>
                  <p>
                    Ang BaboyHub ay direktang ugnayan ng mga hog raiser at mamimili sa Villareal, Samar. Walang komisyon at hindi kami humahawak ng pera o online payment.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-slate-900">
                    2. Anti-Scam at Personal na Pagsusuri
                  </p>
                  <p>
                    Huwag magpadala ng online downpayment bago personal na makita ang baboy sa kulungan. Ang sinumang mapatunayang manloloko o nagpo-post ng pekeng presyo/litrato ay agad tatanggalin sa platform.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-slate-900">
                    3. Biosecurity &amp; ASF Compliance
                  </p>
                  <p>
                    Malulusog at walang sintomas ng ASF na baboy lamang ang maaaring ibenta. Sundin ang Municipal Agriculture / Veterinary Health Certificate (VHC) requirements bago ibiyahe ang baboy.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-slate-900">
                    4. Data Privacy (Republic Act No. 10173)
                  </p>
                  <p>
                    Ang iyong pangalan, numero, at barangay ay gagamitin lamang para sa lehitimong bentahan sa BaboyHub. Nakatago (masked) ang iyong cellphone number laban sa spam bots at hindi namin kailanman ibebenta ang iyong data.
                  </p>
                </div>
              </div>
            </div>

            {/* Required Consent Checkboxes */}
            <div className="space-y-2.5">
              <label className="min-h-[44px] flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-[#FAFAFA] cursor-pointer text-xs text-slate-700 transition-colors duration-150">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-brand-700 rounded border-slate-300 focus:ring-brand-700 shrink-0"
                />
                <span className="leading-relaxed">
                  Nabasa ko at sumasang-ayon ako sa{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    Terms of Service
                  </Link>{" "}
                  at{" "}
                  <Link
                    href="/safety"
                    target="_blank"
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    Biosecurity / Anti-Scam Rules
                  </Link>{" "}
                  ng BaboyHub Villareal, Samar.
                </span>
              </label>

              <label className="min-h-[44px] flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-[#FAFAFA] cursor-pointer text-xs text-slate-700 transition-colors duration-150">
                <input
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-brand-700 rounded border-slate-300 focus:ring-brand-700 shrink-0"
                />
                <span className="leading-relaxed">
                  Nabasa ko at pinahihintulutan ko ang{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    Privacy Policy (RA 10173)
                  </Link>{" "}
                  para sa ligtas na paggamit ng aking contact details at barangay.
                </span>
              </label>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep(1);
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold border border-slate-300 transition-colors duration-150"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Bumalik</span>
              </button>

              <button
                type="submit"
                disabled={submitting || !acceptedTerms || !acceptedPrivacy}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold rounded-lg transition-colors duration-150 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? "Ginagawa ang account..."
                    : "Sumang-ayon at Tapusin ang Account"}
                </span>
              </button>
            </div>
          </form>
        )}

        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            May account ka na?{" "}
            <Link
              href="/auth/login"
              className="text-brand-700 font-semibold hover:underline"
            >
              Mag-login dito
            </Link>
          </p>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
            <span>Protected by RA 10173 Privacy Rules</span>
          </span>
        </div>
      </div>
    </div>
  );
}
