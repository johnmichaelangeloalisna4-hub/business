import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { AuthProvider } from "@/components/auth/AuthProvider";
import dynamic from "next/dynamic";

const PWAInstaller = dynamic(
  () => import("@/components/pwa/PWAInstaller").then((mod) => mod.PWAInstaller),
  { ssr: false }
);

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://baboyhub.ph";

export const viewport: Viewport = {
  themeColor: "#047857",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BaboyHub Villareal, Samar | Buy & Sell Biik at Baboy",
    template: "%s | BaboyHub Villareal, Samar",
  },
  description:
    "Lokal na online livestock marketplace para sa Villareal, Samar—direktang bili at benta ng biik (piglets), fatteners, inahin, barako, at native baboy sa lahat ng 38 barangay.",
  keywords: [
    "baboy for sale villareal samar",
    "biik for sale villareal samar",
    "piglets for sale villareal",
    "native baboy villareal samar",
    "piggery villareal samar",
    "hog livestock marketplace samar",
    "landrace piglets villareal",
    "duroc boar samar",
  ],
  authors: [{ name: "BaboyHub Villareal, Samar" }],
  creator: "BaboyHub Villareal",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192x192.png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: siteUrl,
    siteName: "BaboyHub Villareal, Samar",
    title: "BaboyHub - Pig & Hog Marketplace for Villareal, Samar",
    description:
      "Bumili at magbenta ng biik, fatteners, palahian, at native baboy diretso sa mga hog raiser ng Villareal, Samar.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "BaboyHub Villareal, Samar Pig Marketplace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BaboyHub - Pig & Hog Marketplace for Villareal, Samar",
    description:
      "Bumili at magbenta ng biik, fatteners, palahian, at native baboy diretso sa mga hog raiser ng Villareal, Samar.",
    images: [
      "https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLdOrg = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "BaboyHub Villareal, Samar",
    url: siteUrl,
    logo: `${siteUrl}/icons/icon-512x512.png`,
    description:
      "Local online marketplace for livestock and hog trading in Villareal, Samar, Philippines.",
    areaServed: "Villareal, Samar, Philippines",
    sameAs: [],
  };

  return (
    <html lang="tl-PH" className={`${inter.variable} ${plusJakarta.variable} antialiased`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }}
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-[#FAFAFA] text-slate-900 selection:bg-brand-100 selection:text-brand-900">
        <AuthProvider>
          <Navbar />
          <main className="flex-1 pb-24 md:pb-0 min-w-0">{children}</main>
          <Footer />
          <MobileBottomNav />
          <PWAInstaller />
        </AuthProvider>
      </body>
    </html>
  );
}
