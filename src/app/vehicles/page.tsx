import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { VehicleCatalogueClient } from "@/components/VehicleCatalogueClient";
import { getCategories, getOffers, getVehicles } from "@/lib/db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}): Promise<Metadata> {
  const { category = "" } = await searchParams;
  const categories = await getCategories(false);
  const matched = categories.find((c) => c.slug === category);

  if (matched) {
    const title = `Mahindra ${matched.name} Showroom in Anantapur | MGB Mobiles`;
    const description = `Explore Mahindra ${matched.name} at MGB Mobiles Anantapur (NH-44 Kakkalapalli). Compare models, prices, specifications, and latest offers.`;
    return buildPageMetadata({
      title,
      description,
      path: `/vehicles?category=${matched.slug}`,
      image: matched.imageUrl,
      keywords: [
        `Mahindra ${matched.name} Anantapur`,
        `${matched.name} showroom in Anantapur`,
        "MGB Mobiles Anantapur",
      ],
    });
  }

  return buildPageMetadata({
    title: "New Mahindra Cars, SUVs, EVs & Commercial Vehicles in Anantapur | MGB Mobiles",
    description:
      "Browse all Mahindra SUVs, Electric SUVs, and Commercial Vehicles (including VEERO & Bolero Pickups) at MGB Mobiles, NH-44 Highway, Anantapur.",
    path: "/vehicles",
    keywords: [
      "New cars in Anantapur",
      "Best SUV showroom in Anantapur",
      "Electric car showroom in Anantapur",
      "Commercial vehicle showroom in Anantapur",
    ],
  });
}

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; fuel?: string }>;
}) {
  const { category = "", q = "", fuel = "" } = await searchParams;
  const [categories, vehicles, offers] = await Promise.all([
    getCategories(false),
    getVehicles(false),
    getOffers(false),
  ]);
  const matchedCategory = categories.find((c) => c.slug === category);

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Vehicles", path: "/vehicles" },
    ...(matchedCategory
      ? [{ name: matchedCategory.name, path: `/vehicles?category=${matchedCategory.slug}` }]
      : []),
  ];

  return (
    <div className="bg-[#F4F5F7] min-h-screen">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />

      <div className="bg-[#0B192C] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
            MGB Mobiles • NH-44 Anantapur Lineup
          </span>
          <h1 className="mt-1.5 font-heading text-3xl font-bold sm:text-4xl">
            {matchedCategory
              ? `Mahindra ${matchedCategory.name} in Anantapur`
              : "Explore Mahindra Vehicles in Anantapur"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Compare models currently offered at MGB Mobiles across SUVs, Born-Electric
            SUVs, and Commercial Vehicles. *Ex-showroom prices shown.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <VehicleCatalogueClient
          key={`${category}-${q}-${fuel}`}
          categories={categories}
          vehicles={vehicles}
          offers={offers}
          initialCategory={category}
          initialQuery={q}
          initialFuel={fuel}
        />
      </div>
    </div>
  );
}
