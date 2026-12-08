"use client";

import { Fuel, Gauge, Tag } from "lucide-react";
import Link from "next/link";
import {
  getFuelBadgeClass,
  getFuelStartingVariant,
  getVehicleFuelOptions,
  normalizeFuelLabel,
} from "@/lib/fuel";
import type { Offer, Vehicle } from "@/lib/types";
import { useDealershipModals } from "./DealershipModalProvider";

export function VehicleCard({
  vehicle,
  activeOffer,
  selectedFuel = "All",
}: {
  vehicle: Vehicle;
  activeOffer?: Offer;
  selectedFuel?: string;
}) {
  const { openEnquiryModal } = useDealershipModals();
  const fuelOptions = getVehicleFuelOptions(vehicle);
  const normalizedFuel =
    selectedFuel && selectedFuel !== "All" ? normalizeFuelLabel(selectedFuel) : "";
  const fuelMatchedVariant = normalizedFuel
    ? getFuelStartingVariant(vehicle, normalizedFuel)
    : null;
  const shownPriceDisplay =
    fuelMatchedVariant?.priceDisplay || vehicle.priceDisplay;
  const shownStartingPrice =
    fuelMatchedVariant !== null
      ? fuelMatchedVariant.exShowroomPrice
      : vehicle.startingPrice;
  const enquiryVehicleLabel =
    normalizedFuel && fuelMatchedVariant
      ? `${vehicle.name} (${normalizedFuel} - ${fuelMatchedVariant.name})`
      : vehicle.name;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      {/* Image Container — Original image appearance preserved */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-b from-slate-100 via-slate-50 to-white">
        <Link href={`/vehicles/${vehicle.slug}`} className="block h-full w-full">
          <img
            src={vehicle.primaryImage}
            alt={`${vehicle.name} at MGB Mobiles Mahindra Showroom Anantapur`}
            className={`h-full w-full transition duration-500 group-hover:scale-103 ${
              (vehicle.primaryImage.startsWith("/images/vehicles/") ||
                vehicle.primaryImage.startsWith("/images/lmm/")) &&
              vehicle.primaryImage.toLowerCase().endsWith(".png") &&
              !vehicle.primaryImage.includes("interior") &&
              !vehicle.primaryImage.includes("camper")
                ? "object-contain p-3"
                : "object-cover"
            }`}
          />
        </Link>

        {/* Admin-controlled Labels */}
        {vehicle.labels.length > 0 && (
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {vehicle.labels.map((label) => (
              <span
                key={label}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide shadow-xs ${
                  label === "New Launch"
                    ? "bg-[#E31837] text-white"
                    : label === "Limited Stock"
                    ? "bg-amber-500 text-white"
                    : "bg-[#0B192C] text-white"
                }`}
              >
                {label}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href={`/vehicles/${vehicle.slug}`}
              className="font-heading text-lg font-bold text-[#0B192C] transition group-hover:text-[#E31837]"
            >
              {vehicle.name}
            </Link>
            <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
              {vehicle.tagline}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
          {shownStartingPrice > 0 ? (
            <>
              <span className="text-xs font-medium text-slate-500">
                {normalizedFuel ? `${normalizedFuel} Starts at` : "Starts at"}
              </span>
              <span className="font-heading text-lg font-bold text-[#E31837]">
                {shownPriceDisplay}
              </span>
              <span className="text-[11px] text-slate-400">Ex-showroom</span>
            </>
          ) : (
            <span className="font-heading text-base font-bold text-[#E31837]">
              {shownPriceDisplay || "Contact Showroom for Quote"}
            </span>
          )}
        </div>

        {/* Fuel Options Pills */}
        {fuelOptions.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {fuelOptions.map((fuel) => (
              <span
                key={fuel}
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                  normalizedFuel &&
                  fuel.toLowerCase() === normalizedFuel.toLowerCase()
                    ? "border-[#E31837] bg-[#E31837] text-white"
                    : getFuelBadgeClass(fuel)
                }`}
              >
                {fuel}
              </span>
            ))}
          </div>
        )}

        {/* Key Specs */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 border-y border-slate-100 py-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5 shrink-0 text-[#E31837]" />
            <span className="truncate">{vehicle.fuelTypes.join(" / ")}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 shrink-0 text-[#0B192C]" />
            <span className="truncate">{vehicle.transmissions.join(" / ")}</span>
          </div>
        </div>

        {/* Active Offer Highlight */}
        {activeOffer && (
          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-[#E31837]/8 px-2.5 py-1.5 text-xs font-medium text-[#E31837]">
            <Tag className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{activeOffer.offerAmount}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-auto pt-4">
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/vehicles/${vehicle.slug}`}
              className="inline-flex items-center justify-center rounded-lg border border-[#0B192C] px-3 py-2.5 text-xs font-semibold text-[#0B192C] transition hover:bg-[#0B192C] hover:text-white"
            >
              View Details
            </Link>
            <button
              type="button"
              onClick={() =>
                openEnquiryModal({
                  enquiryType: "Vehicle",
                  vehicleName: enquiryVehicleLabel,
                  title: `Enquire for ${vehicle.name}`,
                })
              }
              className="inline-flex items-center justify-center rounded-lg bg-[#E31837] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#C0122D]"
            >
              Enquire Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
