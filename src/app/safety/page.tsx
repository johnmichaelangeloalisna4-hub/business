import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  AlertTriangle,
  FileCheck2,
  Syringe,
  PhoneCall,
  CheckCircle2,
  ArrowLeft,
  Flag,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Safety & Biosecurity Guide",
  description:
    "Mga gabay sa ligtas na pagbili at pagbenta ng baboy at biik, anti-scam checklist, at ASF biosecurity sa Villareal, Samar.",
};

export default function SafetyCenterPage() {
  const antiScamRules = [
    {
      title: "Huwag mag-downpayment bago makita ang baboy",
      detail:
        "Huwag magpadala ng GCash, Maya, o bank transfer sa hindi pa personal na nakikitang baboy o kulungan. Magbayad lamang sa aktuwal na pickup.",
    },
    {
      title: "Personal na bisitahin ang kulungan sa Villareal",
      detail:
        "Suriin ang sigla ng baboy, gana sa pagkain, at kalinisan ng kulungan bago magsara ng transaksyon. Kung maaari, magsama ng kasama sa pagbisita.",
    },
    {
      title: "Tiyakin ang presyo at timbang nang harap-harapan",
      detail:
        "Gamitin ang maayos na timbangan sa lugar ng pickup at kumpirmahin ang kabuuang presyo bago magbayad. Mag-ingat sa presyong masyadong mababa kaysa karaniwan.",
    },
    {
      title: "Itago ang kopya ng usapan at resibo",
      detail:
        "Gamitin ang in-app BaboyHub messages o SMS para malinaw ang napag-usapang presyo, bilang ng ulo, at kondisyon ng baboy.",
    },
  ];

  const biosecurityChecklist = [
    "Gumamit ng malinis na bota o footbath disinfectant bago pumasok sa kulungan ng seller.",
    "Huwag magpasok ng sasakyang hindi nalinisan o na-disinfect lalo na kung galing sa ibang babuyan.",
    "I-quarantine ng 14 hanggang 21 araw ang bagong biling biik o palahian bago ihalo sa ibang alaga.",
    "Humingi ng rekord ng bakuna (Iron, Hog Cholera, Deworming) at petsa ng huling turok.",
    "Humingi ng Veterinary Health Certificate (VHC) at Municipal Agriculture clearance sa Villareal, Samar bago ibiyahe ang baboy.",
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Bumalik sa Marketplace</span>
          </Link>
        </div>

        {/* Hero Header */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-700" aria-hidden="true" />
            <span>BaboyHub Villareal Safety Center</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-[-0.025em]">
              100% Ligtas na Kalakalan ng Baboy sa Villareal, Samar
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
              Ang kaligtasan ng bawat hog raiser, mamimili, at ng ating mga alagang baboy ang pangunahing prayoridad ng BaboyHub. Sundin ang mga gabay na ito sa bawat transaksyon.
            </p>
          </div>
        </section>

        {/* Anti-Scam Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-700" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-slate-900">
              Gabay Laban sa Scam (Anti-Scam Protection)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {antiScamRules.map((rule) => (
              <div
                key={rule.title}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-2"
              >
                <h3 className="text-base font-bold text-slate-900">{rule.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{rule.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Asymmetric Bento: Biosecurity Checklist + Municipal Permit */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center shrink-0">
                <Syringe className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  ASF &amp; Farm Biosecurity Checklist
                </h2>
                <p className="text-xs text-slate-500">
                  Protektahan ang mga babuyan sa 38 barangay ng Villareal
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {biosecurityChecklist.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2
                    className="w-4 h-4 text-brand-600 shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#0F172A] text-white rounded-2xl p-6 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 flex items-center justify-center">
                <FileCheck2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Mga Kinakailangang Dokumento
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Bago ilabas o ibiyahe ang baboy sa labas ng barangay, makipag-ugnayan sa{" "}
                <strong className="text-white">
                  Municipal Agriculture Office (MAO) ng Villareal, Samar
                </strong>{" "}
                para sa Veterinary Health Certificate (VHC) at Shipping Permit.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-rose-700 font-semibold text-sm">
                <Flag className="w-4 h-4" aria-hidden="true" />
                <span>May kahina-hinalang post o seller?</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Gamitin agad ang <strong>&ldquo;I-report ang Ad&rdquo;</strong> button sa loob ng anumang listing upang masuri at maalis agad ng aming Villareal moderation team.
              </p>
              <div className="pt-1 flex flex-wrap gap-2">
                <Link
                  href="/"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition-colors duration-150"
                >
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  <span>Magpatuloy sa Marketplace</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
