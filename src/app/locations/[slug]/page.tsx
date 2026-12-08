import {
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { TestimonialCarousel } from "@/components/TestimonialCarousel";
import {
  getCategories,
  getLocations,
  getSiteSettings,
  getTestimonials,
} from "@/lib/db";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  DEALERSHIP_GEO,
  NEARBY_AREAS_SERVED,
  PRIMARY_LOCATION_SLUG,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (slug !== PRIMARY_LOCATION_SLUG) {
    return { title: "Showroom Location Not Found" };
  }

  return buildPageMetadata({
    title:
      "MGB Mobiles Mahindra Showroom NH-44 Kakkalapalli, Anantapur | Directions & Contact",
    description:
      "Visit MGB Mobiles authorized Mahindra showroom and service centre at NH-44 Highway, Kakkalapalli Village, Anantapur (515002). Explore SUVs, EVs, commercial & LMM vehicles, finance & OEM service.",
    path: `/locations/${PRIMARY_LOCATION_SLUG}`,
    keywords: [
      "MGB Mobiles Anantapur",
      "Mahindra showroom NH-44 Anantapur",
      "Mahindra showroom Kakkalapalli",
      "Mahindra service centre Anantapur",
      "Car showroom near me Anantapur",
    ],
  });
}

export default async function ShowroomLocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug !== PRIMARY_LOCATION_SLUG) {
    notFound();
  }

  const [locations, settings, categories, testimonials] = await Promise.all([
    getLocations(false),
    getSiteSettings(),
    getCategories(false),
    getTestimonials(false),
  ]);
  const location = locations[0];
  if (!location) notFound();

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Showroom Locations", path: "/contact" },
    {
      name: "NH-44 Kakkalapalli, Anantapur",
      path: `/locations/${PRIMARY_LOCATION_SLUG}`,
    },
  ];

  return (
    <div className="bg-[#F4F5F7] min-h-screen">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />

      {/* Header */}
      <div className="bg-[#0B192C] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
            Authorized Mahindra Dealership • NH-44 Highway
          </span>
          <h1 className="mt-1.5 font-heading text-3xl font-bold sm:text-4xl">
            {location.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Serving Anantapur, Anantapuram (అనంతపురం), and surrounding Rayalaseema
            towns with Mahindra SUVs, Born-Electric SUVs, Commercial Vehicles,
            LMM, Finance, and Genuine OEM Service.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
        {/* Main Showroom Card + Map */}
        <section className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div>
              <span className="inline-block rounded-full bg-[#E31837]/10 px-3 py-0.5 text-xs font-semibold text-[#E31837]">
                {location.type}
              </span>
              <h2 className="mt-2 font-heading text-xl font-bold text-[#0B192C]">
                Verified Showroom Address &amp; Hours
              </h2>
            </div>

            <div className="space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E31837]" />
                <span>
                  {location.address}, {location.city} – {location.pincode}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Compass className="h-4 w-4 shrink-0 text-[#0B192C]" />
                <span className="text-xs text-slate-600">
                  Coordinates: {DEALERSHIP_GEO.latitude}° N,{" "}
                  {DEALERSHIP_GEO.longitude}° E
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E31837]" />
                <a
                  href={`tel:${location.phone.replace(/\s+/g, "")}`}
                  className="font-semibold text-[#0B192C] hover:text-[#E31837]"
                >
                  {location.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#0B192C]" />
                <span>{location.businessHours}</span>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3 pt-2">
              <a
                href={location.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B192C] px-3 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Navigation className="h-3.5 w-3.5" />
                Get Directions
              </a>
              <a
                href={`tel:${location.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0B192C] hover:border-[#0B192C]"
              >
                <Phone className="h-3.5 w-3.5 text-[#E31837]" />
                Call Now
              </a>
              <a
                href={`https://wa.me/${location.whatsapp}?text=${encodeURIComponent(
                  `Hello ${location.name}, I would like directions and showroom details.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 lg:col-span-7 min-h-[320px]">
            <iframe
              src={location.mapEmbedUrl}
              title={location.name}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[320px] w-full border-0"
            />
          </div>
        </section>

        {/* Showroom Facilities & Nearby Areas Served */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-heading text-lg font-bold text-[#0B192C]">
              Facilities at Our NH-44 Kakkalapalli Hub
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              {settings.facilities.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E31837]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-heading text-lg font-bold text-[#0B192C]">
              Areas Served Across Anantapur District
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Conveniently accessible along the Hyderabad–Bangalore Highway
              (NH-44) for customers across Anantapur and nearby towns:
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {NEARBY_AREAS_SERVED.map((area) => (
                <span
                  key={area}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-[#0B192C]"
                >
                  {area}
                </span>
              ))}
            </div>
            <div className="mt-5 border-t border-slate-100 pt-4 flex flex-wrap gap-3 text-xs font-semibold">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/vehicles?category=${c.slug}`}
                  className="text-[#E31837] hover:underline"
                >
                  Explore {c.name} →
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Customer Testimonials */}
        <section>
          <h2 className="mb-5 font-heading text-2xl font-bold text-[#0B192C]">
            Customer Reviews from Anantapur Owners
          </h2>
          <TestimonialCarousel testimonials={testimonials} />
        </section>
      </div>
    </div>
  );
}
