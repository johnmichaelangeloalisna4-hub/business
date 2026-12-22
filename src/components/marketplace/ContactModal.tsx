"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Listing } from "@/lib/types";
import { MarketplaceService } from "@/lib/data/marketplace-service";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  checkActionCooldown,
  maskPhoneNumber,
  sanitizePhoneForHref,
  sanitizeText,
} from "@/lib/security";
import {
  X,
  Phone,
  MessageSquare,
  Send,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Eye,
  AlertCircle,
} from "lucide-react";

interface ContactModalProps {
  listing: Listing;
  onClose: () => void;
}

export function ContactModal({ listing, onClose }: ContactModalProps) {
  const { user } = useAuth();
  const seller = listing.seller;
  const phoneNumber = seller?.phone || "0917 842 1928";
  const cleanPhone = sanitizePhoneForHref(phoneNumber);

  const [phoneRevealed, setPhoneRevealed] = useState(false);
  const [messageText, setMessageText] = useState(
    `Magandang araw po ${seller?.full_name || ""}! Interesado po kami sa inyong baboy na "${listing.title}" (${formatCurrency(
      listing.price
    )}). Available pa po ba ito? Salamat po!`
  );
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleaned = sanitizeText(messageText, 1000);
    if (cleaned.length < 3) {
      setErrorMsg("Mag-type ng maikling mensahe bago ipadala.");
      return;
    }

    const waitSeconds = checkActionCooldown("send_message", 5000);
    if (waitSeconds > 0) {
      setErrorMsg(`Maghintay ng ${waitSeconds}s bago magpadala ulit ng mensahe.`);
      return;
    }

    setIsSending(true);
    try {
      await MarketplaceService.sendMessage(
        listing.id,
        cleaned,
        user?.id || "buyer-1",
        listing.seller_id
      );
      setSentSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1800);
    } catch (err) {
      console.error(err);
      setErrorMsg("Hindi naipadala ang mensahe. Pakisubukan muli.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-2xl border border-slate-200 overflow-hidden relative max-h-[90vh] flex flex-col"
      >
        {/* Clean Light Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-base overflow-hidden shrink-0">
              {seller?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={seller.avatar_url}
                  alt={seller.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                seller?.full_name?.charAt(0) || "S"
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3
                  id="contact-modal-title"
                  className="text-base font-bold text-slate-900 truncate"
                >
                  {seller?.full_name || "Hog Raiser"}
                </h3>
                {seller?.is_verified && (
                  <CheckCircle2
                    className="w-4 h-4 text-brand-600 shrink-0"
                    aria-label="Verified Raiser"
                  />
                )}
              </div>
              <p className="text-xs text-slate-500 truncate">
                {seller?.farm_name || "Lokal na Babuyan"} &middot;{" "}
                {listing.barangay ? `Brgy. ${listing.barangay}, Villareal` : listing.location}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 inline-flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors duration-150 shrink-0"
            aria-label="Isara"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto">
          {/* Listing Summary */}
          <div className="bg-[#FAFAFA] p-3.5 sm:p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <p className="text-slate-900 font-semibold text-sm truncate">
                {listing.title}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{listing.location}</span>
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-display text-base sm:text-lg font-bold text-slate-900 tabular-nums">
                {formatCurrency(listing.price)}
              </p>
            </div>
          </div>

          {/* Privacy-Protected Phone Number Reveal + Call & SMS */}
          <div className="space-y-2.5">
            {!phoneRevealed ? (
              <button
                type="button"
                onClick={() => setPhoneRevealed(true)}
                className="w-full min-h-[44px] inline-flex flex-wrap items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white font-semibold text-xs sm:text-sm text-center transition-colors duration-150 tabular-nums"
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>Ipakita ang Numero ({maskPhoneNumber(phoneNumber)})</span>
              </button>
            ) : (
              <>
                <a
                  href={`tel:${cleanPhone}`}
                  className="w-full min-h-[44px] inline-flex flex-wrap items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white font-semibold text-xs sm:text-sm text-center transition-colors duration-150 tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>
                    Tawagan ({phoneNumber})
                  </span>
                </a>

                <a
                  href={`sms:${cleanPhone}?body=${encodeURIComponent(
                    `Kumusta po ${seller?.full_name || ""}! Interesado po ako sa inyong baboy sa BaboyHub Villareal: "${listing.title}" (${formatCurrency(
                      listing.price
                    )}). Available pa po ba? Salamat po!`
                  )}`}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm border border-slate-300 hover:border-slate-400 transition-colors duration-150"
                >
                  <MessageSquare className="w-4 h-4 text-brand-700 shrink-0" />
                  <span>Mag-text sa Cellphone (SMS)</span>
                </a>
              </>
            )}
          </div>

          {/* Quick In-App Inquiry Form */}
          <div className="pt-4 border-t border-slate-200">
            {sentSuccess ? (
              <div className="p-4 rounded-xl bg-brand-50 border border-brand-200 flex items-center gap-3 text-brand-900">
                <CheckCircle2 className="w-5 h-5 text-brand-700 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Naipadala na ang mensahe</p>
                  <p className="text-xs text-brand-800">
                    Makikita ito ng seller sa kanyang BaboyHub inbox.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="space-y-2.5">
                <label
                  htmlFor="quick-inquiry"
                  className="block text-xs font-semibold text-slate-700"
                >
                  O magpadala ng direktang mensahe sa BaboyHub
                </label>
                <textarea
                  id="quick-inquiry"
                  rows={2}
                  maxLength={1000}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="w-full text-sm p-3 bg-[#FAFAFA] border border-slate-200 rounded-lg focus:bg-white focus:border-brand-700 focus:ring-0 text-slate-800 resize-none"
                />
                {errorMsg && (
                  <p className="text-xs text-rose-700 flex items-center gap-1.5 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSending || !messageText.trim()}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors duration-150 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSending ? "Ipinapadala..." : "Ipadala ang Mensahe"}</span>
                </button>
              </form>
            )}
          </div>

          {/* Anti-Scam & Biosecurity Reminder */}
          <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1.5">
            <p className="font-semibold flex items-center gap-1.5 text-amber-950">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Anti-Scam &amp; Biosecurity Paalala</span>
            </p>
            <p className="leading-relaxed text-amber-900/90">
              Huwag mag-downpayment online bago personal na makita ang baboy sa kulungan sa Villareal. Humingi ng VHC bago ibiyahe.{" "}
              <Link
                href="/safety"
                onClick={onClose}
                className="font-semibold text-amber-950 underline underline-offset-2"
              >
                Basahin ang Safety Guide
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
