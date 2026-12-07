"use client";

import { Calendar, Tag } from "lucide-react";
import type { Offer } from "@/lib/types";
import { useDealershipModals } from "./DealershipModalProvider";

export function OfferCard({ offer }: { offer: Offer }) {
  const { openEnquiryModal } = useDealershipModals();

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-b from-slate-100 via-slate-50 to-white">
        <img
          src={offer.imageUrl}
          alt={`${offer.vehicleName || offer.title} offer at MGB Mobiles Mahindra Anantapur`}
          className={`h-full w-full ${
            offer.imageUrl.startsWith("/images/vehicles/") &&
            offer.imageUrl.toLowerCase().endsWith(".png") &&
            !offer.imageUrl.includes("interior") &&
            !offer.imageUrl.includes("camper")
              ? "object-contain p-3"
              : "object-cover"
          }`}
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#E31837] px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
          <Tag className="h-3 w-3" />
          {offer.offerType}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {offer.vehicleName && (
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {offer.vehicleName}
          </div>
        )}
        <h3 className="mt-1 font-heading text-lg font-bold text-[#0B192C]">
          {offer.title}
        </h3>
        <div className="mt-2 inline-block self-start rounded-lg bg-[#E31837]/10 px-3 py-1 font-heading text-sm font-bold text-[#E31837]">
          {offer.offerAmount}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {offer.description}
        </p>

        <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Calendar className="h-3.5 w-3.5 text-[#0B192C]" />
          <span>Valid until: {offer.validUntil}</span>
        </div>

        <p className="mt-2 text-[11px] leading-snug text-slate-400">
          {offer.terms || "*Terms and conditions apply."}
        </p>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() =>
              openEnquiryModal({
                enquiryType: "Offer",
                vehicleName: offer.vehicleName,
                offerTitle: offer.title,
                title: `Enquire: ${offer.title}`,
                subtitle: "Lock in this dealership offer with our Anantapur sales team.",
              })
            }
            className="w-full rounded-lg bg-[#0B192C] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E31837]"
          >
            Enquire About This Offer
          </button>
        </div>
      </div>
    </article>
  );
}
