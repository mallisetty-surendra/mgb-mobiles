import {
  ArrowRight,
  Award,
  BadgeIndianRupee,
  CarFront,
  CheckCircle2,
  Cog,
  Headphones,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmiCalculator } from "@/components/EmiCalculator";
import { HeroSlider } from "@/components/HeroSlider";
import { JsonLd } from "@/components/JsonLd";
import { LocationCard } from "@/components/LocationCard";
import { OfferCard } from "@/components/OfferCard";
import { TestimonialCarousel } from "@/components/TestimonialCarousel";
import { VehicleCard } from "@/components/VehicleCard";
import {
  getCategories,
  getHeroBanners,
  getLocations,
  getOffers,
  getSiteSettings,
  getTestimonials,
  getVehicles,
} from "@/lib/db";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  CORE_SEO_KEYWORDS,
  NEARBY_AREAS_SERVED,
  PRIMARY_LOCATION_SLUG,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Mahindra Car Showroom in Anantapur | MGB Mobiles",
  description:
    "Looking for the best car showroom in Anantapur? Visit MGB Mobiles Mahindra to explore SUVs, electric cars, latest offers, finance options and book a test drive.",
  path: "/",
  keywords: CORE_SEO_KEYWORDS,
});

const HOME_FAQS = [
  {
    question: "Where is MGB Mobiles Mahindra Showroom located in Anantapur?",
    answer:
      "MGB Mobiles is located on the Hyderabad–Bangalore Highway (NH-44), Sy. No. 241/2C, 242 & 243, Bangalore Road, Kakkalapalli Village, Ananthapuramu, Andhra Pradesh – 515002.",
  },
  {
    question: "Which Mahindra SUVs and Electric SUVs are available at MGB Mobiles?",
    answer:
      "We showcase Mahindra Scorpio N, Scorpio Classic, XUV 3XO, XUV700, Thar, Thar ROXX, Bolero, Bolero Neo, Born-Electric SUVs BE 6 and XEV 9e, plus VEERO, Bolero MaXX Pik-Up, and Bolero Camper models.",
  },
  {
    question: "Does MGB Mobiles have an authorized Mahindra service centre in Anantapur?",
    answer:
      "Yes, our NH-44 Kakkalapalli hub houses an authorized Mahindra service centre offering periodic maintenance, repairs, diagnostics, and 100% genuine Mahindra OEM spare parts.",
  },
  {
    question: "Can I check Mahindra car finance and monthly EMI online?",
    answer:
      "Yes, use our interactive EMI calculator on the website to estimate monthly instalments by down payment, interest rate, and tenure, and submit a finance enquiry directly to our Anantapur team.",
  },
];

export const dynamic = "force-dynamic";

const WHY_CHOOSE_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Authorized Mahindra Dealership",
    desc: "Official sales, warranty, and service partner for Mahindra vehicles in Anantapur.",
  },
  {
    icon: CarFront,
    title: "Wide Range of Vehicles",
    desc: "Complete lineup across SUVs, Born-Electric SUVs, Commercial Vehicles, and Pickups.",
  },
  {
    icon: Users,
    title: "Professional Sales Assistance",
    desc: "Knowledgeable advisors guiding you through variants, features, and transparent on-road pricing.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Flexible Finance Assistance",
    desc: "Customized loan options, competitive interest rates, and quick documentation support.",
  },
  {
    icon: Cog,
    title: "Genuine Mahindra Spare Parts",
    desc: "100% authentic OEM spare parts and accessories for lasting performance and safety.",
  },
  {
    icon: Wrench,
    title: "Professional Vehicle Servicing",
    desc: "Certified technicians, modern diagnostic bays, and scheduled periodic maintenance.",
  },
  {
    icon: Headphones,
    title: "Customer-Focused Support",
    desc: "Dedicated assistance from booking and delivery through every kilometre of ownership.",
  },
  {
    icon: Sparkles,
    title: "Showroom Consultation",
    desc: "Guided vehicle walkthroughs and variant comparisons at our NH-44 Highway Showroom, Kakkalapalli, Anantapur.",
  },
];

export default function HomePage() {
  const banners = getHeroBanners(false);
  const categories = getCategories(false);
  const vehicles = getVehicles(false);
  const offers = getOffers(false);
  const locations = getLocations(false);
  const testimonials = getTestimonials(false);
  const settings = getSiteSettings();

  const featuredVehicles = vehicles.slice(0, 6);

  return (
    <div className="bg-white">
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Home", path: "/" }])} />
      <JsonLd data={buildFaqJsonLd(HOME_FAQS)} />
      {/* 1. Cinematic Hero Slider */}
      <HeroSlider banners={banners} />

      {/* 2. Explore Vehicles by Category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
              Product Portfolio
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C] sm:text-3xl">
              Explore Mahindra Vehicles by Category
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Browse rugged SUVs, next-generation Born-Electric SUVs, commercial
              cargo carriers, and versatile pickups offered at MGB Mobiles, Anantapur.
            </p>
          </div>
          <Link
            href="/vehicles"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E31837] hover:underline"
          >
            View Complete Catalogue <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {categories.map((cat) => {
            const catVehicles = vehicles.filter((v) => v.categorySlug === cat.slug);
            return (
              <Link
                key={cat.slug}
                href={`/vehicles?category=${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-[#0B192C] shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <div className="relative h-64 w-full overflow-hidden sm:h-72">
                  <img
                    src={cat.imageUrl}
                    alt={`Mahindra ${cat.name} at MGB Mobiles Showroom Anantapur`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-[#0B192C]/45 to-transparent" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-[#E31837] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider">
                      {catVehicles.length}{" "}
                      {catVehicles.length === 1 ? "Model" : "Models"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/90 group-hover:text-white">
                      Explore {cat.name} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <h3 className="mt-2 font-heading text-2xl font-bold">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-200 line-clamp-2">
                    {cat.description}
                  </p>
                  {catVehicles.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {catVehicles.slice(0, 5).map((v) => (
                        <span
                          key={v.slug}
                          className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] text-white backdrop-blur-xs"
                        >
                          {v.name.replace(/^Mahindra\s+/i, "")}
                        </span>
                      ))}
                      {catVehicles.length > 5 && (
                        <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] text-white">
                          +{catVehicles.length - 5} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Vehicles */}
      <section className="bg-[#F4F5F7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
                Showroom Highlights
              </span>
              <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C] sm:text-3xl">
                Popular & Newly Launched Mahindra Models
              </h2>
            </div>
            <Link
              href="/vehicles"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E31837]"
            >
              Filter & Compare All Vehicles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredVehicles.map((vehicle) => {
              const matchingOffer = offers.find(
                (o) =>
                  o.vehicleSlug === vehicle.slug ||
                  o.vehicleName.toLowerCase() === vehicle.name.toLowerCase()
              );
              return (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  activeOffer={matchingOffer}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Latest Dealership Offers */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
              Current Promotions
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C] sm:text-3xl">
              Latest Offers at MGB Mobiles
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Active dealership schemes — expired offers are automatically hidden.
              *Terms and conditions apply.
            </p>
          </div>
          <Link
            href="/offers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E31837] hover:underline"
          >
            View All Active Offers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {offers.slice(0, 3).map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </section>

      {/* 5. Why Choose MGB Mobiles */}
      <section className="bg-[#0B192C] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
              The MGB Mobiles Advantage
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold sm:text-3xl">
              Why Choose MGB Mobiles, Anantapur?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Dedicated to authentic Mahindra ownership — from showroom selection
              and flexible finance to genuine OEM service.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-[#E31837]/60 hover:bg-white/10"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E31837] text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Editable Dealership Achievements & Facts */}
          {settings.achievements.length > 0 && (
            <div className="mt-10 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {settings.achievements.map((stat, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-black/25 p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E31837]">
                    <Award className="h-4 w-4" />
                    {stat.label}
                  </div>
                  <div className="mt-1.5 font-heading text-lg font-bold text-white">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{stat.note}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Interactive Finance & EMI Calculator */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
              Easy Vehicle Finance
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C] sm:text-3xl">
              Plan Your Monthly EMI Instantly
            </h2>
          </div>
          <Link
            href="/finance"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E31837] hover:underline"
          >
            Open Dedicated Finance Page <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <EmiCalculator
          vehicles={vehicles}
          defaultVehiclePrice={vehicles[0]?.startingPrice || 1369000}
          defaultVehicleName={vehicles[0]?.name || "Mahindra Scorpio N"}
        />
      </section>

      {/* 7. Showroom Locations */}
      <section className="bg-[#F4F5F7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
                Visit Us in Anantapur
              </span>
              <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C] sm:text-3xl">
                Showroom & Service Centre
              </h2>
            </div>
            <Link
              href={`/locations/${PRIMARY_LOCATION_SLUG}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E31837] hover:underline"
            >
              Showroom Details &amp; Areas Served <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div
            className={`mt-8 grid gap-6 ${
              locations.length > 1 ? "lg:grid-cols-2" : "max-w-4xl"
            }`}
          >
            {locations.map((loc) => (
              <LocationCard key={loc.id} location={loc} showMap />
            ))}
          </div>
        </div>
      </section>

      {/* 8. Customer Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
              Customer Voices
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C] sm:text-3xl">
              Experiences from Mahindra Owners
            </h2>
          </div>
          <Link
            href="/about#testimonials"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#E31837]"
          >
            <CheckCircle2 className="h-4 w-4 text-[#E31837]" />
            Read More & Share Your Review
          </Link>
        </div>

        <TestimonialCarousel testimonials={testimonials} />
      </section>

      {/* 9. Local SEO Dealership Guide & FAQs */}
      <section className="border-t border-slate-200 bg-[#F4F5F7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
              Anantapur • Anantapuram • అనంతపురం
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C] sm:text-3xl">
              Your Authorized Mahindra Dealer in Anantapur – MGB Mobiles
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-heading text-base font-bold text-[#0B192C]">
                Looking for the Best Car Showroom in Anantapur?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                MGB Mobiles is your authorized Mahindra dealer in Anantapur
                (Anantapuram / అనంతపురం), conveniently positioned on the
                Hyderabad–Bangalore Highway (NH-44) at Kakkalapalli Village. Whether
                you are comparing family SUVs, electric vehicles, or commercial
                utility trucks, our showroom delivers transparent guidance.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-heading text-base font-bold text-[#0B192C]">
                Explore Mahindra Vehicles at MGB Mobiles
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Discover{" "}
                <Link href="/vehicles?category=suvs" className="font-semibold text-[#E31837] hover:underline">
                  Mahindra SUVs
                </Link>{" "}
                (Scorpio N, Scorpio Classic, XUV 3XO, XUV700, Thar, Thar ROXX,
                Bolero, Bolero Neo),{" "}
                <Link href="/vehicles?category=electric-suvs" className="font-semibold text-[#E31837] hover:underline">
                  Electric SUVs
                </Link>{" "}
                (BE 6, XEV 9e),{" "}
                <Link href="/vehicles?category=commercial-vehicles" className="font-semibold text-[#E31837] hover:underline">
                  Commercial Vehicles
                </Link>{" "}
                (VEERO, Bolero MaXX Pik-Up), and{" "}
                <Link href="/vehicles?category=pickups" className="font-semibold text-[#E31837] hover:underline">
                  Pickups
                </Link>
                .
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-heading text-base font-bold text-[#0B192C]">
                Find a Mahindra Showroom Near You
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Customers searching for a Mahindra showroom or service centre near
                Anantapur can visit our{" "}
                <Link
                  href={`/locations/${PRIMARY_LOCATION_SLUG}`}
                  className="font-semibold text-[#E31837] hover:underline"
                >
                  NH-44 Kakkalapalli hub
                </Link>{" "}
                serving {NEARBY_AREAS_SERVED.slice(0, 8).join(", ")}, and across
                Rayalaseema.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-heading text-base font-bold text-[#0B192C]">
                Latest Mahindra Car Offers in Anantapur
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Save on your new vehicle with seasonal cash benefits, exchange
                bonuses, corporate schemes, and commercial fleet packages. Browse{" "}
                <Link href="/offers" className="font-semibold text-[#E31837] hover:underline">
                  active Mahindra offers in Anantapur
                </Link>{" "}
                updated live from our dealership desk.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-heading text-base font-bold text-[#0B192C]">
                Why Choose MGB Mobiles?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                From clear ex-showroom &amp; on-road quotations to{" "}
                <Link href="/service" className="font-semibold text-[#E31837] hover:underline">
                  authorized Mahindra servicing and genuine spare parts
                </Link>
                , MGB Mobiles supports every stage of ownership with trained sales
                and service specialists.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-heading text-base font-bold text-[#0B192C]">
                Mahindra Car Finance &amp; Showroom Assistance
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Plan your monthly budget using our{" "}
                <Link href="/finance" className="font-semibold text-[#E31837] hover:underline">
                  Mahindra EMI Calculator
                </Link>{" "}
                and connect with our finance team or{" "}
                <Link href="/contact" className="font-semibold text-[#E31837] hover:underline">
                  request a callback
                </Link>{" "}
                for personalized showroom consultation.
              </p>
            </article>
          </div>

          {/* Concise FAQ Block */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h3 className="font-heading text-xl font-bold text-[#0B192C]">
              Frequently Asked Questions – MGB Mobiles Anantapur
            </h3>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {HOME_FAQS.map((faq) => (
                <div key={faq.question} className="space-y-1.5">
                  <h4 className="font-heading text-sm font-bold text-[#0B192C]">
                    {faq.question}
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
