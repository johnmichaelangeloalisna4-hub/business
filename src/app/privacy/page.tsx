import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Patakaran sa privacy at proteksyon ng personal na impormasyon (RA 10173) sa BaboyHub Villareal, Samar.",
};

export default function PrivacyPolicyPage() {
  const sections = [
    {
      title: "1. Mga Impormasyong Kinokolekta Namin",
      body: "Kapag gumawa ka ng account o nag-post ng baboy sa BaboyHub Villareal, kinokolekta lamang namin ang mga impormasyong kailangan para sa lokal na kalakalan: buong pangalan, cellphone number, pangalan ng farm (kung seller), barangay sa Villareal, Samar, email address, mga litrato ng baboy, at mga mensahe sa loob ng platform.",
    },
    {
      title: "2. Paano Namin Ginagamit ang Iyong Impormasyon",
      body: "Ginagamit ang iyong detalye upang ipakita ang iyong mga listing sa mga mamimili sa Villareal, paganahin ang direktang tawag, SMS, o in-app messaging, i-verify ang mga lehitimong hog raiser, at suriin ang mga ulat laban sa scam o paglabag sa biosecurity.",
    },
    {
      title: "3. Proteksyon ng Numero at Lokasyon (Privacy by Design)",
      body: "Nakatago (masked) ang iyong cellphone number sa default na view at ipinapakita lamang kapag pinindot ng mamimili ang 'Ipakita ang Numero'. Tanging pangalan ng barangay lamang ang nakalathala sa publiko—hindi namin kailanman inilalabas ang eksaktong address ng iyong bahay o kulungan.",
    },
    {
      title: "4. Hindi Namin Ibinibenta ang Iyong Data",
      body: "Hindi namin kailanman ibinibenta, pinapaupahan, o ibinabahagi ang iyong personal na impormasyon sa mga third-party advertiser. Ang data ay protektado gamit ang secure database Row Level Security (RLS), role-based access control, at HTTPS security headers.",
    },
    {
      title: "5. Iyong mga Karapatan (Data Privacy Act of 2012 - RA 10173)",
      body: "Alinsunod sa Republic Act No. 10173 (Data Privacy Act of the Philippines), may karapatan kang suriin, itama, o tanggalin ang iyong mga post at personal na impormasyon anumang oras mula sa iyong Seller Dashboard o sa pamamagitan ng pakikipag-ugnayan sa aming Villareal moderation team.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-8 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Bumalik sa Home</span>
        </Link>

        <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <header className="pb-6 border-b border-slate-200 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-700" aria-hidden="true" />
              <span>Data Privacy Act (RA 10173)</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-[-0.02em]">
              Privacy Policy (Patakaran sa Privacy)
            </h1>
            <p className="text-xs text-slate-500 tabular-nums">
              BaboyHub Villareal, Samar &middot; Huling binago: Disyembre 2026
            </p>
          </header>

          <div className="space-y-6">
            {sections.map((section) => (
              <section key={section.title} className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900">{section.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{section.body}</p>
              </section>
            ))}
          </div>

          <footer className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-sm">
            <Link
              href="/terms"
              className="font-semibold text-brand-700 hover:underline inline-flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>Basahin din ang Terms of Service</span>
            </Link>
            <Link
              href="/safety"
              className="font-medium text-slate-600 hover:text-slate-900"
            >
              Safety &amp; Biosecurity Guide &rarr;
            </Link>
          </footer>
        </article>
      </div>
    </div>
  );
}
