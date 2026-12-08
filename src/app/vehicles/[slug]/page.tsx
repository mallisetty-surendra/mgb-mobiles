import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { VehicleDetailClient } from "@/components/VehicleDetailClient";
import {
  getCategories,
  getOffers,
  getSiteSettings,
  getVehicleBySlug,
  getVehicles,
} from "@/lib/db";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildVehicleJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) {
    return { title: "Vehicle Not Found" };
  }

  return buildPageMetadata({
    title: `${vehicle.name} Price in Anantapur | MGB Mobiles`,
    description: `Explore ${vehicle.name} at MGB Mobiles Mahindra Anantapur & Hindupur. Check prices, variants, specifications, colours, and request an on-road quote.`,
    path: `/vehicles/${vehicle.slug}`,
    image: vehicle.primaryImage,
    keywords: [
      `${vehicle.name} price in Anantapur`,
      `${vehicle.name} showroom Anantapur`,
      `${vehicle.name} MGB Mobiles`,
      "Mahindra dealer in Anantapur",
    ],
  });
}

export default async function VehicleDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) notFound();

  const [categories, allVehicles, activeOffers, settings] = await Promise.all([
    getCategories(false),
    getVehicles(false),
    getOffers(false),
    getSiteSettings(),
  ]);
  const category = categories.find((c) => c.slug === vehicle.categorySlug);
  const relatedVehicles = allVehicles
    .filter((v) => v.slug !== vehicle.slug)
    .sort((a, b) => {
      const aSame = a.categorySlug === vehicle.categorySlug ? 1 : 0;
      const bSame = b.categorySlug === vehicle.categorySlug ? 1 : 0;
      return bSame - aSame || b.popularityScore - a.popularityScore;
    })
    .slice(0, 3);

  const matchingOffers = activeOffers.filter(
    (o) =>
      o.vehicleSlug === vehicle.slug ||
      o.vehicleName.toLowerCase() === vehicle.name.toLowerCase()
  );

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Vehicles", path: "/vehicles" },
    ...(category
      ? [{ name: category.name, path: `/vehicles?category=${category.slug}` }]
      : []),
    { name: vehicle.name, path: `/vehicles/${vehicle.slug}` },
  ];

  return (
    <>
      <JsonLd data={buildVehicleJsonLd(vehicle)} />
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />

      {/* Visible Semantic Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-slate-200 bg-white py-2.5 text-xs text-slate-500"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 sm:px-6">
          {breadcrumbs.map((item, idx) => (
            <span key={item.path} className="inline-flex items-center gap-2">
              {idx > 0 && <span aria-hidden="true">/</span>}
              {idx === breadcrumbs.length - 1 ? (
                <span className="font-semibold text-[#0B192C]">{item.name}</span>
              ) : (
                <Link href={item.path} className="hover:text-[#E31837]">
                  {item.name}
                </Link>
              )}
            </span>
          ))}
        </div>
      </nav>

      <VehicleDetailClient
        vehicle={vehicle}
        offers={matchingOffers}
        relatedVehicles={relatedVehicles}
        settings={settings}
      />
    </>
  );
}
