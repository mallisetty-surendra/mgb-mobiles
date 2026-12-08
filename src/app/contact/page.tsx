import { Clock, Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactEnquiryForm } from "@/components/ContactEnquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { LocationCard } from "@/components/LocationCard";
import { getLocations, getSiteSettings, getVehicles } from "@/lib/db";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  PRIMARY_LOCATION_SLUG,
  SECONDARY_PHONE,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title:
    "Contact MGB Mobiles Mahindra Showroom Anantapur & Hindupur | Directions & Phone",
  description:
    "Visit MGB Mobiles Authorized Mahindra Dealerships on NH-44 Highway, Kakkalapalli, Anantapur (515002) and Hindupur, Andhra Pradesh. Call +91 6303804206 or +91 7815961264, get Google Maps directions, or enquire online.",
  path: "/contact",
  keywords: [
    "Mahindra showroom near me",
    "Car showroom near me",
    "MGB Mobiles Anantapur address",
    "MGB Mobiles Hindupur",
    "Mahindra dealer in Hindupur",
    "MGB Mobiles phone number",
  ],
});

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [locations, settings, vehicles] = await Promise.all([
    getLocations(false),
    getSiteSettings(),
    getVehicles(false),
  ]);

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
        ])}
      />
      <div className="bg-[#0B192C] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
            Showroom Locator & Support
          </span>
          <h1 className="mt-1.5 font-heading text-3xl font-bold sm:text-4xl">
            Contact MGB Mobiles – Anantapur &amp; Hindupur
          </h1>
          <div className="mt-4 flex flex-wrap gap-6 text-sm text-slate-300">
            <span className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#E31837]" />
              {settings.primaryPhone} / {SECONDARY_PHONE}
            </span>
            <span className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#E31837]" />
              {settings.email}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#E31837]" />
              {settings.businessHours}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-12">
        {/* Showroom Locator Grid */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-2xl font-bold text-[#0B192C]">
              Showrooms &amp; Service Centres
            </h2>
            <Link
              href={`/locations/${PRIMARY_LOCATION_SLUG}`}
              className="text-xs font-semibold text-[#E31837] hover:underline"
            >
              View Anantapur NH-44 Showroom Details →
            </Link>
          </div>
          <div
            className={`mt-5 grid gap-6 ${
              locations.length > 1 ? "lg:grid-cols-2" : "max-w-4xl"
            }`}
          >
            {locations.map((loc) => (
              <LocationCard key={loc.id} location={loc} showMap />
            ))}
          </div>
        </section>

        {/* Contact Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-heading text-2xl font-bold text-[#0B192C]">
            Send Us an Enquiry
          </h2>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Have a question about pricing, exchange valuation, corporate offers,
            or servicing? Write to us directly.
          </p>
          <ContactEnquiryForm vehicles={vehicles} />
        </section>
      </div>
    </div>
  );
}
