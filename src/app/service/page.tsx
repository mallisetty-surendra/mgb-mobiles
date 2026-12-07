import {
  CalendarClock,
  ClipboardCheck,
  Cog,
  Headphones,
  Settings,
  Wrench,
} from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { ServiceBookingForm } from "@/components/ServiceBookingForm";
import { getLocations, getVehicles } from "@/lib/db";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Mahindra Service Centre in Anantapur | MGB Mobiles NH-44",
  description:
    "Book periodic maintenance, general vehicle service, repairs, and genuine Mahindra spare parts at MGB Mobiles authorized Mahindra service centre on NH-44, Anantapur.",
  path: "/service",
  keywords: [
    "Mahindra service centre near me",
    "Mahindra service centre Anantapur",
    "Mahindra genuine spare parts Anantapur",
    "MGB Mobiles service centre NH-44",
  ],
});

const SERVICE_FAQS = [
  {
    question: "Where is the MGB Mobiles Mahindra service centre located in Anantapur?",
    answer:
      "Our authorized Mahindra service centre is located at Sy. No. 241/2C, 242 & 243, Hyderabad–Bangalore Highway (NH-44), Kakkalapalli Village, Ananthapuramu, Andhra Pradesh – 515002.",
  },
  {
    question: "Does MGB Mobiles use genuine Mahindra spare parts?",
    answer:
      "Yes, all periodic maintenance, mechanical repairs, and replacements at MGB Mobiles use 100% genuine Mahindra OEM spare parts fitted by trained technicians.",
  },
];

export const dynamic = "force-dynamic";

const SERVICE_PILLARS = [
  {
    icon: CalendarClock,
    title: "Periodic Maintenance",
    desc: "Factory-recommended oil, filter, brake, and fluid maintenance schedules.",
  },
  {
    icon: Settings,
    title: "General Vehicle Service",
    desc: "Comprehensive checkups for SUVs, Electric SUVs, and Commercial vehicles.",
  },
  {
    icon: Wrench,
    title: "Vehicle Repair",
    desc: "Mechanical, electrical, suspension, and body repairs by trained technicians.",
  },
  {
    icon: Cog,
    title: "Genuine Spare Parts",
    desc: "100% authentic Mahindra OEM spare parts backed by manufacturer quality.",
  },
  {
    icon: ClipboardCheck,
    title: "Vehicle Inspection",
    desc: "Pre-trip diagnostics, wheel alignment, AC check, and safety inspections.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    desc: "Transparent job estimates, status updates, and dedicated service advisors.",
  },
];

export default function ServicePage() {
  const vehicles = getVehicles(false);
  const locations = getLocations(false);

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Service Centre", path: "/service" },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(SERVICE_FAQS)} />
      <div className="bg-[#0B192C] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
            After-Sales Excellence
          </span>
          <h1 className="mt-1.5 font-heading text-3xl font-bold sm:text-4xl">
            Authorized Mahindra Service & Genuine Spares
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Keep your Mahindra performing at its peak with certified technicians,
            modern diagnostic bays, and genuine OEM parts in Anantapur.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-12">
        {/* 6 Service Pillars */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E31837]/10 text-[#E31837]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-3 font-heading text-base font-bold text-[#0B192C]">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Service Booking Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-heading text-2xl font-bold text-[#0B192C]">
            Book a Service Appointment
          </h2>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Submit your vehicle details and our service desk will confirm your
            bay timing.
          </p>
          <ServiceBookingForm vehicles={vehicles} locations={locations} />
        </div>
      </div>
    </div>
  );
}
