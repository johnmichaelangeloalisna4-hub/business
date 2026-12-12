"use client";

import { useEffect, useState } from "react";
import { Listing } from "@/lib/types";
import { MarketplaceService } from "@/lib/data/marketplace-service";
import { checkActionCooldown, sanitizeText } from "@/lib/security";
import { X, AlertTriangle, CheckCircle2, AlertCircle } from "lucide-react";

interface ReportModalProps {
  listing: Listing;
  onClose: () => void;
}

export function ReportModal({ listing, onClose }: ReportModalProps) {
  const [reason, setReason] = useState("Nabenta na (Sold already) pero nakapost pa rin");
  const [details, setDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reasons = [
    "Nabenta na (Sold already) pero nakapost pa rin",
    "Maling presyo o hinalang scam / bogus seller",
    "Maling barangay o hindi totoo ang kulungan",
    "May sakit ang baboy o lumalabag sa biosecurity (ASF)",
    "Iba pang kadahilanan",
  ];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const waitSeconds = checkActionCooldown("submit_report", 15000);
    if (waitSeconds > 0) {
      setErrorMsg(`Maghintay ng ${waitSeconds}s bago mag-report muli.`);
      return;
    }

    setIsSubmitting(true);
    try {
      await MarketplaceService.submitReport(
        listing.id,
        sanitizeText(reason, 200),
        sanitizeText(details, 1500)
      );
      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 1800);
    } catch (err) {
      console.error(err);
      setErrorMsg("Hindi naisumite ang ulat. Pakisubukan muli.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-2xl border border-slate-200 overflow-hidden relative max-h-[90vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 id="report-modal-title" className="text-base font-bold text-slate-900">
              I-report ang Listing
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Isara"
            className="w-11 h-11 inline-flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors duration-150"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {submitted ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900">
                Salamat sa iyong ulat
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Susuriin ito agad ng aming Villareal moderation team upang mapanatiling ligtas ang BaboyHub.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                Piliin ang dahilan ng pag-report para sa:{" "}
                <strong className="font-semibold text-slate-900">{listing.title}</strong>
              </p>

              <div className="space-y-2">
                {reasons.map((r) => (
                  <label
                    key={r}
                    className={`min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors duration-150 ${
                      reason === r
                        ? "border-brand-700 bg-brand-50/50 text-slate-900 font-medium"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="report_reason"
                      value={r}
                      checked={reason === r}
                      onChange={(e) => setReason(e.target.value)}
                      className="text-brand-700 focus:ring-brand-700 border-slate-300"
                    />
                    <span className="leading-snug">{r}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="report-details"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Karagdagang Paliwanag (Opsyonal)
                </label>
                <textarea
                  id="report-details"
                  rows={2}
                  maxLength={1500}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Magbigay ng dagdag na detalye..."
                  className="w-full text-sm p-3 bg-[#FAFAFA] border border-slate-200 rounded-lg focus:bg-white focus:border-brand-700 focus:ring-0 resize-none"
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-rose-700 flex items-center gap-1.5 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors duration-150"
                >
                  Kanselahin
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[44px] px-5 bg-rose-700 hover:bg-rose-800 text-white text-sm font-semibold rounded-lg transition-colors duration-150 disabled:opacity-50"
                >
                  {isSubmitting ? "Ipinapadala..." : "Isumite ang Ulat"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
