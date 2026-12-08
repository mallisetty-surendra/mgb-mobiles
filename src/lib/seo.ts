import type { Metadata } from "next";
import type {
  DealershipLocation,
  Offer,
  SiteSettings,
  Testimonial,
  Vehicle,
} from "./types";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://mgbmobiles.com"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = "/images/banners/scorpio-n-hero-clean.png";

export const PRIMARY_LOCATION_SLUG = "nh44-kakkalapalli-anantapur";

export const SECONDARY_PHONE = "+91 7815961264";

export const DEALERSHIP_GEO = {
  latitude: 14.6415,
  longitude: 77.5668,
};

export const NEARBY_AREAS_SERVED = [
  "Anantapur",
  "Anantapuram",
  "అనంతపురం",
  "Kakkalapalli",
  "Dharmavaram",
  "Hindupur",
  "Tadipatri",
  "Guntakal",
  "Kadiri",
  "Penukonda",
  "Kalyandurg",
  "Rayadurg",
  "Pamidi",
  "Uravakonda",
];

export const CORE_SEO_KEYWORDS = [
  "Best car showroom in Anantapur",
  "Best car showroom near me",
  "Car showroom near me",
  "Car showroom in Anantapur",
  "Best Mahindra showroom in Anantapur",
  "Mahindra showroom near me",
  "Mahindra dealer in Anantapur",
  "MGB Mobiles Anantapur",
  "Mahindra showroom Anantapur",
  "Best SUV showroom in Anantapur",
  "New cars in Anantapur",
  "Electric car showroom in Anantapur",
  "Commercial vehicle showroom in Anantapur",
  "Mahindra car offers in Anantapur",
  "Mahindra service centre near me",
  "Mahindra service centre Anantapur",
  "Mahindra Anantapuram",
  "మహీంద్రా షోరూమ్ అనంతపురం",
];

export function absoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return SITE_URL;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  keywords = [],
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
}): Metadata {
  const canonical = absoluteUrl(path);
  const ogImage = absoluteUrl(image);

  return {
    title: { absolute: title },
    description,
    keywords: Array.from(new Set([...keywords, ...CORE_SEO_KEYWORDS.slice(0, 8)])),
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "MGB Mobiles – Mahindra Anantapur",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: ogImage,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationJsonLd(
  settings: SiteSettings,
  locations: DealershipLocation[] = []
) {
  const phones = Array.from(
    new Set([
      settings.primaryPhone.replace(/\s+/g, ""),
      SECONDARY_PHONE.replace(/\s+/g, ""),
    ])
  );
  const primaryLoc = locations.find((l) => l.isPrimary) || locations[0];
  const hindupurLoc = locations.find((l) =>
    l.city.toLowerCase().includes("hindupur")
  );

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "MGB Mobiles – Mahindra",
    legalName: "MGB Mobiles",
    url: SITE_URL,
    logo: absoluteUrl("/images/mgb-logo.jpg"),
    description:
      "Authorized Mahindra automobile dealership in Anantapur & Hindupur offering Mahindra SUVs, Electric SUVs, Commercial Vehicles, and Last Mile Mobility (LMM) vehicles, plus finance, exchange, and authorized service support.",
    email: settings.email,
    telephone: phones,
    address: {
      "@type": "PostalAddress",
      streetAddress:
        primaryLoc?.address ||
        "Sy. No. 241/2C, 242 & 243, Hyderabad–Bangalore Highway (NH-44), Bangalore Road, Kakkalapalli Village",
      addressLocality: "Ananthapuramu",
      addressRegion: "Andhra Pradesh",
      postalCode: primaryLoc?.pincode || "515002",
      addressCountry: "IN",
    },
    sameAs: locations.map((l) => l.directionsUrl).filter(Boolean),
    contactPoint: phones.map((tel) => ({
      "@type": "ContactPoint",
      telephone: tel,
      contactType: "customer service",
      areaServed: ["Anantapur", "Hindupur", "Andhra Pradesh"],
      availableLanguage: ["English", "Telugu", "Hindi"],
    })),
    ...(hindupurLoc
      ? {
          department: {
            "@type": "AutoDealer",
            name: hindupurLoc.name,
            address: {
              "@type": "PostalAddress",
              streetAddress: hindupurLoc.address,
              addressLocality: "Hindupur",
              addressRegion: "Andhra Pradesh",
              addressCountry: "IN",
            },
            telephone: phones,
          },
        }
      : {}),
  };
}

export function buildAutoDealerJsonLd(
  settings: SiteSettings,
  locationsOrPrimary: DealershipLocation | DealershipLocation[] | undefined,
  testimonials: Testimonial[] = []
) {
  const locList = Array.isArray(locationsOrPrimary)
    ? locationsOrPrimary
    : locationsOrPrimary
    ? [locationsOrPrimary]
    : [];
  const location = locList.find((l) => l.isPrimary) || locList[0];

  const address =
    location?.address ||
    "Sy. No. 241/2C, 242 & 243, Hyderabad–Bangalore Highway (NH-44), Bangalore Road, Kakkalapalli Village";
  const pincode = location?.pincode || "515002";
  const primaryPhone = (location?.phone || settings.primaryPhone).replace(
    /\s+/g,
    ""
  );
  const phones = Array.from(
    new Set([primaryPhone, SECONDARY_PHONE.replace(/\s+/g, "")])
  );
  const mapsUrl =
    location?.directionsUrl ||
    "https://www.google.com/maps/search/?api=1&query=MGB+Mobiles+Mahindra+Kakkalapalli+Anantapur+515002";

  return {
    "@context": "https://schema.org",
    "@type": ["AutoDealer", "LocalBusiness"],
    "@id": `${SITE_URL}/#autodealer`,
    parentOrganization: {
      "@id": `${SITE_URL}/#organization`,
    },
    name: `${settings.dealershipName} – Authorized Mahindra Showroom & Service Centre`,
    alternateName: [
      "MGB Mobiles, Mahindra",
      "MGB Mobiles Anantapur",
      "MGB Mobiles Hindupur",
    ],
    description:
      "Authorized Mahindra car, SUV, electric SUV, commercial vehicle, and Last Mile Mobility (LMM) dealership in Anantapur & Hindupur, Andhra Pradesh.",
    url: SITE_URL,
    logo: absoluteUrl("/images/mgb-logo.jpg"),
    image: [
      absoluteUrl(DEFAULT_OG_IMAGE),
      absoluteUrl("/images/banners/xev-9e-hero-clean.png"),
      absoluteUrl("/images/vehicles/be-6.jpg"),
    ],
    telephone: phones,
    email: settings.email,
    brand: {
      "@type": "Brand",
      name: "Mahindra",
    },
    priceRange: "₹₹–₹₹₹",
    currenciesAccepted: "INR",
    address: {
      "@type": "PostalAddress",
      streetAddress: address,
      addressLocality: "Ananthapuramu",
      addressRegion: "Andhra Pradesh",
      postalCode: pincode,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: DEALERSHIP_GEO.latitude,
      longitude: DEALERSHIP_GEO.longitude,
    },
    hasMap: mapsUrl,
    sameAs: locList.map((l) => l.directionsUrl).filter(Boolean),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "09:30",
        closes: "18:30",
      },
    ],
    areaServed: NEARBY_AREAS_SERVED.map((area) => ({
      "@type": "Place",
      name: `${area}, Andhra Pradesh`,
    })),
    ...(testimonials.length > 0
      ? {
          review: testimonials.slice(0, 5).map((t) => ({
            "@type": "Review",
            author: {
              "@type": "Person",
              name: t.customerName,
            },
            reviewBody: t.review,
            reviewRating: {
              "@type": "Rating",
              ratingValue: t.rating,
              bestRating: 5,
              worstRating: 1,
            },
            ...(t.vehiclePurchased
              ? { itemReviewed: { "@type": "Product", name: t.vehiclePurchased } }
              : {}),
          })),
        }
      : {}),
    contactPoint: phones.map((tel) => ({
      "@type": "ContactPoint",
      telephone: tel,
      contactType: "sales and service",
      areaServed: "IN",
      availableLanguage: ["English", "Telugu", "Hindi"],
    })),
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "MGB Mobiles – Mahindra Anantapur",
    url: SITE_URL,
    inLanguage: "en-IN",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/vehicles?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildVehicleJsonLd(vehicle: Vehicle) {
  const url = absoluteUrl(`/vehicles/${vehicle.slug}`);
  const images = Array.from(
    new Set([vehicle.primaryImage, ...vehicle.exteriorImages].filter(Boolean))
  ).map(absoluteUrl);

  return {
    "@context": "https://schema.org",
    "@type": ["Vehicle", "Product"],
    "@id": `${url}#vehicle`,
    name: vehicle.name,
    description: `${vehicle.name} at MGB Mobiles Mahindra Anantapur. ${vehicle.tagline}. Engine: ${vehicle.engineSpec}.`,
    url,
    image: images,
    sku: vehicle.slug,
    mpn: vehicle.slug,
    model: vehicle.name,
    category: vehicle.categorySlug,
    brand: {
      "@type": "Brand",
      name: "Mahindra",
    },
    manufacturer: {
      "@type": "Organization",
      name: "Mahindra & Mahindra Ltd.",
    },
    fuelType: vehicle.fuelTypes.join(", "),
    vehicleTransmission: vehicle.transmissions.join(", "),
    seatingCapacity: vehicle.seatingCapacity,
    vehicleEngine: {
      "@type": "EngineSpecification",
      name: vehicle.engineSpec,
    },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      ...(vehicle.startingPrice > 0 ? { price: vehicle.startingPrice } : {}),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "AutoDealer",
        "@id": `${SITE_URL}/#autodealer`,
        name: "MGB Mobiles – Authorized Mahindra Dealership, Anantapur",
      },
    },
  };
}

export function buildOfferCatalogJsonLd(offers: Offer[]) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Mahindra Car Offers at MGB Mobiles Anantapur",
    itemListElement: offers.map((o) => ({
      "@type": "Offer",
      name: o.title,
      description: o.description,
      validThrough: o.validUntil,
      url: o.vehicleSlug
        ? absoluteUrl(`/vehicles/${o.vehicleSlug}`)
        : absoluteUrl("/vehicles"),
      seller: {
        "@type": "AutoDealer",
        "@id": `${SITE_URL}/#autodealer`,
        name: "MGB Mobiles – Mahindra Anantapur",
      },
    })),
  };
}

export function buildFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}
