import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { EmiCalculator } from "@/components/EmiCalculator";
import { JsonLd } from "@/components/JsonLd";
import { getVehicles } from "@/lib/db";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Mahindra Car Finance & EMI Calculator Anantapur | MGB Mobiles",
  description:
    "Calculate your monthly Mahindra car EMI and apply for flexible auto finance assistance at MGB Mobiles, NH-44 Highway, Anantapur.",
  path: "/finance",
  keywords: [
    "Mahindra car finance Anantapur",
    "Mahindra EMI calculator",
    "Car loan Anantapur MGB Mobiles",
  ],
});

const FINANCE_FAQS = [
  {
    question: "Does MGB Mobiles Anantapur provide car loan and finance assistance?",
    answer:
      "Yes, MGB Mobiles provides in-house vehicle finance assistance with leading banks and NBFCs for Mahindra SUVs, Electric SUVs, Commercial Vehicles, and LMM vehicles.",
  },
  {
    question: "Are the EMI calculator figures final?",
    answer:
      "Calculated EMI amounts are indicative only and depend on lender approval, down payment, tenure, and prevailing interest rates.",
  },
];

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const vehicles = await getVehicles(false);

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Finance & EMI Calculator", path: "/finance" },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(FINANCE_FAQS)} />
      <div className="bg-[#0B192C] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
            Auto Finance Desk
          </span>
          <h1 className="mt-1.5 font-heading text-3xl font-bold sm:text-4xl">
            Mahindra Finance & EMI Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Estimate your monthly EMI instantly and connect with MGB Mobiles
            finance specialists for tailored passenger, EV, and commercial loans.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
        <EmiCalculator
          vehicles={vehicles}
          defaultVehiclePrice={vehicles[0]?.startingPrice || 1369000}
          defaultVehicleName={vehicles[0]?.name || "Mahindra Scorpio N"}
        />

        <div className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-3">
          {[
            {
              title: "Passenger & Electric SUVs",
              desc: "Flexible tenure options up to 84 months with leading public and private sector banks.",
            },
            {
              title: "Commercial & Pickup Loans",
              desc: "Dedicated commercial vehicle financing support for VEERO, Bolero MaXX, and Camper buyers.",
            },
            {
              title: "Transparent Guidance",
              desc: "Clear breakdown of down payment, processing requirements, and indicative EMI schedules.",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#E31837]" />
              <div>
                <h3 className="font-heading text-sm font-bold text-[#0B192C]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
