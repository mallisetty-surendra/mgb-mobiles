import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { OffersFilterClient } from "@/components/OffersFilterClient";
import { getOffers } from "@/lib/db";
import {
  buildBreadcrumbJsonLd,
  buildOfferCatalogJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Mahindra Car Offers in Anantapur | MGB Mobiles",
  description:
    "Explore latest Mahindra car offers in Anantapur at MGB Mobiles: year-end offers, festival deals, cash benefits, exchange bonuses, corporate & finance schemes.",
  path: "/offers",
  image: "/images/banners/xuv-3xo-banner.jpg",
  keywords: [
    "Mahindra car offers in Anantapur",
    "Mahindra exchange bonus Anantapur",
    "MGB Mobiles offers",
  ],
});

export const dynamic = "force-dynamic";

export default function OffersPage() {
  const activeOffers = getOffers(false);

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Latest Offers", path: "/offers" },
        ])}
      />
      <JsonLd data={buildOfferCatalogJsonLd(activeOffers)} />

      <div className="bg-[#0B192C] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
            Promotions &amp; Schemes
          </span>
          <h1 className="mt-1.5 font-heading text-3xl font-bold sm:text-4xl">
            Latest Mahindra Car Offers in Anantapur
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Discover active cash benefits, exchange bonuses, corporate privileges,
            and finance schemes at MGB Mobiles, NH-44 Kakkalapalli. Expired offers
            are automatically hidden. *Terms and conditions apply.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <OffersFilterClient offers={activeOffers} />
        <p className="mt-10 border-t border-slate-200 pt-4 text-xs text-slate-500">
          *Terms and conditions apply. All offers are subject to Mahindra &amp; MGB
          Mobiles dealership policy, variant availability, and validity dates.
        </p>
      </div>
    </div>
  );
}
