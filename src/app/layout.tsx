import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { DealershipModalProvider } from "@/components/DealershipModalProvider";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  getCategories,
  getLocations,
  getSiteSettings,
  getTestimonials,
  getVehicles,
} from "@/lib/db";
import {
  buildAutoDealerJsonLd,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
  DEFAULT_OG_IMAGE,
  SITE_URL,
} from "@/lib/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mahindra Car Showroom in Anantapur | MGB Mobiles",
    template: "%s | MGB Mobiles – Mahindra Anantapur",
  },
  description:
    "Visit MGB Mobiles, Authorized Mahindra Showroom in Anantapur & Hindupur, to explore SUVs, Electric SUVs, Commercial Vehicles, LMM models, finance options and enquire online.",
  openGraph: {
    siteName: "MGB Mobiles – Mahindra Anantapur",
    locale: "en_IN",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "MGB Mobiles Mahindra Showroom Anantapur" }],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, categories, vehicles, locations, testimonials] = await Promise.all([
    getSiteSettings(),
    getCategories(false),
    getVehicles(false),
    getLocations(false),
    getTestimonials(false),
  ]);

  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0B192C]">
        <JsonLd data={buildOrganizationJsonLd(settings, locations)} />
        <JsonLd data={buildAutoDealerJsonLd(settings, locations, testimonials)} />
        <JsonLd data={buildWebsiteJsonLd()} />
        <DealershipModalProvider
          categories={categories}
          vehicles={vehicles}
          locations={locations}
          settings={settings}
        >
          <SiteHeader categories={categories} settings={settings} />
          <main className="flex-1">{children}</main>
          <SiteFooter
            categories={categories}
            locations={locations}
            settings={settings}
          />
        </DealershipModalProvider>
      </body>
    </html>
  );
}
