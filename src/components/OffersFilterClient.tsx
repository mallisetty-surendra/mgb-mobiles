"use client";

import { useState } from "react";
import type { Offer } from "@/lib/types";
import { OfferCard } from "./OfferCard";

const OFFER_TYPES = [
  "All",
  "Year-end Offer",
  "Festival Offer",
  "Cash Benefit",
  "Exchange Benefit",
  "Corporate Benefit",
  "Finance Offer",
  "Limited Stock Offer",
];

export function OffersFilterClient({ offers }: { offers: Offer[] }) {
  const [selectedType, setSelectedType] = useState("All");

  const filtered =
    selectedType === "All"
      ? offers
      : offers.filter((o) => o.offerType === selectedType);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {OFFER_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setSelectedType(type)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedType === type
                ? "bg-[#E31837] text-white"
                : "border border-slate-300 bg-white text-[#0B192C] hover:border-[#0B192C]"
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <h3 className="font-heading text-lg font-bold text-[#0B192C]">
            No Active Offers in This Category
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Select another offer category or contact MGB Mobiles Anantapur for
            personalized dealership schemes.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      )}
    </div>
  );
}
