import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Mga tuntunin sa paggamit ng BaboyHub para sa mga hog raiser at mamimili sa Villareal, Samar.",
};

export default function TermsPage() {
  const sections = [
    {
      title: "1. Saklaw ng Serbisyo (Villareal, Samar Only)",
      body: "Ang BaboyHub ay isang lokal na online marketplace na nag-uugnay sa mga hog raiser (nagtitinda) at mamimili sa loob ng 38 barangay ng Villareal, Samar. Ang platform ay nagsisilbing lugar para sa pag-post at paghahanap ng baboy, biik, at palahian—hindi kami ahente, hindi kami humahawak ng bayad, at hindi kami naniningil ng komisyon.",
    },
    {
      title: "2. Tapat na Account at Impormasyon",
      body: "Kinakailangang magbigay ng totoo at wastong pangalan, aktibong cellphone number, at tunay na barangay sa Villareal, Samar. Mahigpit na ipinagbabawal ang pekeng pagkakakilanlan, duplicate spam accounts, o paggamit ng numero ng ibang tao nang walang pahintulot.",
    },
    {
      title: "3. Pananagutan sa Kalusugan ng Baboy at Biosecurity (ASF)",
      body: "Tungkulin ng bawat nagbebenta na siguruhing malusog, walang sintomas ng African Swine Fever (ASF) o iba pang nakakahawang sakit ang mga baboy na ipinopost. Ang nagbebenta at mamimili ay parehong dapat sumunod sa mga alituntunin ng Municipal Agriculture Office (MAO) ng Villareal, Samar kabilang ang pagkuha ng Veterinary Health Certificate (VHC) at Shipping Permit kung kinakailangan.",
    },
    {
      title: "4. Direktang Transaksyon at Anti-Scam Policy",
      body: "Lahat ng usapan ukol sa presyo, timbang, at pagbabayad ay direktang nagaganap sa pagitan ng mamimili at nagbebenta. Upang maiwasan ang scam, mariing inirerekomenda na huwag magpadala ng online downpayment bago personal na makita at masuri ang baboy sa kulungan.",
    },
    {
      title: "5. Mga Ipinagbabawal na Post at Aksyon ng Moderators",
      body: "Ipinagbabawal ang maling presyo, pekeng litrato, pagbebenta ng may sakit na hayop, at anumang panlilinlang. May karapatan ang BaboyHub Villareal administrators na alisin ang anumang listing o i-suspend ang account na lumalabag sa mga tuntuning ito o inireklamo ng komunidad.",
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
              <FileText className="w-3.5 h-3.5 text-brand-700" aria-hidden="true" />
              <span>Legal &amp; Community Rules</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-[-0.02em]">
              Terms of Service (Mga Tuntunin sa Paggamit)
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
              href="/privacy"
              className="font-semibold text-brand-700 hover:underline inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Basahin din ang Privacy Policy</span>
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
