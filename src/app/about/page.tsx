import { Building2, CheckCircle2, Eye, HeartHandshake, Target, Users } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { ReviewSubmitForm } from "@/components/ReviewSubmitForm";
import { TestimonialCarousel } from "@/components/TestimonialCarousel";
import { getSiteSettings, getTestimonials, getVehicles } from "@/lib/db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About MGB Mobiles | Authorized Mahindra Dealer in Anantapur",
  description:
    "Learn about MGB Mobiles, the authorized Mahindra car, SUV, EV, and commercial vehicle dealership on NH-44 Kakkalapalli, Anantapur, Andhra Pradesh.",
  path: "/about",
  keywords: [
    "MGB Mobiles Anantapur",
    "Mahindra dealer in Anantapur",
    "About MGB Mobiles Mahindra",
  ],
});

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [settings, testimonials, vehicles] = await Promise.all([
    getSiteSettings(),
    getTestimonials(false),
    getVehicles(false),
  ]);

  return (
    <div className="bg-white">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />
      {/* Header Banner */}
      <div className="bg-[#0B192C] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
            Authorized Mahindra Dealership
          </span>
          <h1 className="mt-1.5 font-heading text-3xl font-bold sm:text-4xl">
            About {settings.dealershipName}, Anantapur
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            {settings.tagline}
          </p>
        </div>
      </div>

      {/* Company Introduction */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
            Who We Are
          </span>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C] sm:text-3xl">
            Your Trusted Mahindra Partner in Anantapur
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            {settings.aboutIntro}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {settings.achievements.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#E31837]">
                  {item.label}
                </div>
                <div className="mt-1 font-heading text-base font-bold text-[#0B192C]">
                  {item.value}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">{item.note}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-md">
            <img
              src="/images/banners/scorpio-n-hero-clean.png"
              alt="MGB Mobiles Mahindra Showroom Anantapur"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Vision, Mission, Commitment */}
      <section className="bg-[#F4F5F7] py-14">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E31837]/10 text-[#E31837]">
              <Eye className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-[#0B192C]">
              Our Vision
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {settings.vision}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B192C]/10 text-[#0B192C]">
              <Target className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-[#0B192C]">
              Our Mission
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {settings.mission}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E31837]/10 text-[#E31837]">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-[#0B192C]">
              Our Commitment to Customers
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {settings.commitment}
            </p>
          </div>
        </div>
      </section>

      {/* Dealership Facilities & Showroom Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-12">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E31837]">
            <Building2 className="h-4 w-4" />
            Showroom & Workshop Infrastructure
          </div>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C]">
            Dealership Facilities
          </h2>
          <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {settings.facilities.map((facility) => (
              <div
                key={facility}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-[#0B192C]"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#E31837]" />
                <span>{facility}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Showroom Gallery */}
        <div>
          <h2 className="font-heading text-2xl font-bold text-[#0B192C]">
            Showroom Gallery
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {settings.gallery.map((item, idx) => (
              <figure
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <img
                  src={item.url}
                  alt={item.caption}
                  className="aspect-[16/10] w-full object-cover"
                />
                <figcaption className="p-3.5 text-xs font-medium text-slate-700">
                  {item.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Our Team */}
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E31837]">
            <Users className="h-4 w-4" />
            People Behind Your Experience
          </div>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C]">
            Our Team
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {settings.team.map((member, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <span className="inline-block rounded-full bg-[#E31837]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#E31837]">
                  {member.department}
                </span>
                <h3 className="mt-3 font-heading text-base font-bold text-[#0B192C]">
                  {member.name}
                </h3>
                <div className="text-xs font-semibold text-slate-500">
                  {member.role}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials & Review Form */}
      <section id="testimonials" className="bg-[#F4F5F7] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
              Customer Reviews
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B192C]">
              Customer Testimonials
            </h2>
          </div>

          <TestimonialCarousel testimonials={testimonials} />

          <ReviewSubmitForm vehicles={vehicles} />
        </div>
      </section>
    </div>
  );
}
