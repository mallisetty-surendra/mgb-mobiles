"use client";

import {
  Check,
  Cpu,
  Download,
  Fuel,
  Gauge,
  MessageCircle,
  PhoneCall,
  Shield,
  Sofa,
  Users,
} from "lucide-react";
import { useState } from "react";
import type { Offer, SiteSettings, Vehicle } from "@/lib/types";
import { useDealershipModals } from "./DealershipModalProvider";
import { EmiCalculator } from "./EmiCalculator";
import { OfferCard } from "./OfferCard";
import { VehicleCard } from "./VehicleCard";

export function VehicleDetailClient({
  vehicle,
  offers,
  relatedVehicles,
  settings,
}: {
  vehicle: Vehicle;
  offers: Offer[];
  relatedVehicles: Vehicle[];
  settings: SiteSettings;
}) {
  const { openEnquiryModal } = useDealershipModals();

  const allExterior = Array.from(
    new Set([vehicle.primaryImage, ...vehicle.exteriorImages].filter(Boolean))
  );
  const allInterior = vehicle.interiorImages.filter(Boolean);

  const [galleryTab, setGalleryTab] = useState<"exterior" | "interior">("exterior");
  const activeImages =
    galleryTab === "interior" && allInterior.length > 0 ? allInterior : allExterior;
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const currentImg = activeImages[selectedImageIdx] || vehicle.primaryImage;

  const [selectedColor, setSelectedColor] = useState(
    vehicle.colors[0]?.name || ""
  );
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const activeVariant = vehicle.variants[selectedVariantIdx];

  const emiPrice = activeVariant?.exShowroomPrice || vehicle.startingPrice;

  const whatsappText = encodeURIComponent(
    `Hello MGB Mobiles Anantapur, I am interested in the ${vehicle.name}${
      activeVariant ? ` (${activeVariant.name})` : ""
    }${selectedColor ? ` in ${selectedColor}` : ""}. Please share on-road price and availability.`
  );

  return (
    <div className="bg-white">
      {/* Top Hero Split */}
      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Image Gallery */}
            <div className="lg:col-span-7">
              <div className="mb-3 flex items-center justify-between">
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setGalleryTab("exterior");
                      setSelectedImageIdx(0);
                    }}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                      galleryTab === "exterior"
                        ? "bg-[#0B192C] text-white"
                        : "text-slate-600 hover:text-[#0B192C]"
                    }`}
                  >
                    Exterior ({allExterior.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGalleryTab("interior");
                      setSelectedImageIdx(0);
                    }}
                    disabled={allInterior.length === 0}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
                      galleryTab === "interior"
                        ? "bg-[#0B192C] text-white"
                        : "text-slate-600 hover:text-[#0B192C]"
                    }`}
                  >
                    Interior ({allInterior.length})
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {vehicle.labels.map((label) => (
                    <span
                      key={label}
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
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
              </div>

              {/* Large Display Photo (Natural colors preserved) */}
              <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-100 via-slate-50 to-white shadow-sm">
                <img
                  src={currentImg}
                  alt={`${vehicle.name} ${galleryTab} view at MGB Mobiles Mahindra Anantapur`}
                  className={`h-full w-full ${
                    (currentImg.startsWith("/images/vehicles/") ||
                      currentImg.startsWith("/images/lmm/")) &&
                    currentImg.toLowerCase().endsWith(".png") &&
                    !currentImg.includes("interior") &&
                    !currentImg.includes("camper")
                      ? "object-contain p-6"
                      : "object-cover"
                  }`}
                />
              </div>

              {/* Thumbnail Strip */}
              {activeImages.length > 1 && (
                <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                  {activeImages.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setSelectedImageIdx(i)}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                        i === selectedImageIdx
                          ? "border-[#E31837]"
                          : "border-slate-200 opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${vehicle.name} ${galleryTab} photo ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Summary & Actions */}
            <div className="flex flex-col lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#E31837]">
                MGB Mobiles • Authorized Mahindra Dealer
              </span>
              <h1 className="mt-1 font-heading text-3xl font-bold text-[#0B192C] sm:text-4xl">
                {vehicle.name}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">{vehicle.tagline}</p>

              <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">
                  {activeVariant
                    ? `${activeVariant.name} Price`
                    : vehicle.startingPrice > 0
                    ? "Starting Ex-Showroom Price"
                    : "Dealership Quotation"}
                </div>
                <div className="mt-0.5 font-heading text-2xl font-bold text-[#E31837]">
                  {activeVariant?.priceDisplay || vehicle.priceDisplay}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  *Contact MGB Mobiles Anantapur for on-road &amp; applicable EV subsidy
                  pricing.
                </div>
              </div>

              {/* Variant Selector */}
              {vehicle.variants.length > 0 && (
                <div className="mt-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Available Variants
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {vehicle.variants.map((v, idx) => (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          idx === selectedVariantIdx
                            ? "border-[#E31837] bg-[#E31837]/10 text-[#E31837]"
                            : "border-slate-300 bg-white text-[#0B192C] hover:border-[#0B192C]"
                        }`}
                      >
                        {v.name} ({v.priceDisplay})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colour Selection */}
              {vehicle.colors.length > 0 && (
                <div className="mt-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Colour Options:{" "}
                    <span className="text-[#0B192C]">{selectedColor}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2.5">
                    {vehicle.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        title={c.name}
                        aria-label={`Select color ${c.name}`}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                          selectedColor === c.name
                            ? "scale-110 border-[#E31837] ring-2 ring-[#E31837]/25"
                            : "border-slate-300"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    openEnquiryModal({
                      enquiryType: "Vehicle",
                      vehicleName: vehicle.name,
                      title: `Enquire for ${vehicle.name}`,
                      subtitle:
                        "Share your details for variant availability, offers, and on-road pricing.",
                    })
                  }
                  className="inline-flex items-center justify-center rounded-lg bg-[#E31837] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#C0122D]"
                >
                  Enquire Now
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiryModal({
                      enquiryType: "Callback",
                      vehicleName: vehicle.name,
                      title: `Request a Callback — ${vehicle.name}`,
                      subtitle:
                        "Share your phone number for variant availability and on-road pricing.",
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B192C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <PhoneCall className="h-4 w-4" />
                  Request a Callback
                </button>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
                <a
                  href={vehicle.brochureUrl || `/api/vehicles/${vehicle.slug}/brochure`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B192C] transition hover:border-[#0B192C]"
                >
                  <Download className="h-4 w-4 text-[#E31837]" />
                  Download Brochure
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Specifications Strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="font-heading text-2xl font-bold text-[#0B192C]">
          Key Specifications
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SpecBox icon={Gauge} label="Engine / Platform" value={vehicle.engineSpec} />
          <SpecBox
            icon={Gauge}
            label="Power & Torque"
            value={`${vehicle.powerSpec} • ${vehicle.torqueSpec}`}
          />
          <SpecBox
            icon={Fuel}
            label="Fuel Type"
            value={vehicle.fuelTypes.join(" / ")}
          />
          <SpecBox
            icon={Gauge}
            label="Transmission"
            value={vehicle.transmissions.join(" / ")}
          />
          <SpecBox
            icon={Users}
            label="Seating Capacity"
            value={vehicle.seatingCapacity}
          />
          <SpecBox
            icon={Fuel}
            label="Mileage / Driving Range"
            value={vehicle.mileageOrRange}
          />
        </div>
        {vehicle.safetyNote && (
          <p className="mt-3 text-xs text-slate-500">{vehicle.safetyNote}</p>
        )}
      </section>

      {/* Feature Columns */}
      <section className="bg-[#F4F5F7] py-12">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3">
          <FeatureListCard
            icon={Shield}
            title="Safety Features"
            items={vehicle.safetyFeatures}
          />
          <FeatureListCard
            icon={Sofa}
            title="Interior & Comfort"
            items={vehicle.interiorFeatures}
          />
          <FeatureListCard
            icon={Cpu}
            title="Technology & Infotainment"
            items={vehicle.techFeatures}
          />
        </div>
      </section>

      {/* Variant Comparison Table */}
      {vehicle.variants.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <h2 className="font-heading text-2xl font-bold text-[#0B192C]">
            Variant Comparison Table
          </h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="bg-[#0B192C] text-xs uppercase tracking-wider text-white">
                <tr>
                  <th className="px-5 py-3.5">Variant</th>
                  <th className="px-5 py-3.5">Powertrain</th>
                  <th className="px-5 py-3.5">Transmission</th>
                  <th className="px-5 py-3.5">Ex-Showroom Price</th>
                  <th className="px-5 py-3.5">Key Highlights</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {vehicle.variants.map((v) => (
                  <tr key={v.name} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-heading font-bold text-[#0B192C]">
                      {v.name}
                    </td>
                    <td className="px-5 py-4 text-slate-700">{v.powertrain}</td>
                    <td className="px-5 py-4 text-slate-700">{v.transmission}</td>
                    <td className="px-5 py-4 font-semibold text-[#E31837]">
                      {v.priceDisplay}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {v.highlights}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Matching Latest Offers */}
      {offers.length > 0 && (
        <section className="bg-[#F4F5F7] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 className="font-heading text-2xl font-bold text-[#0B192C]">
              Latest Offers on {vehicle.name}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              *Terms and conditions apply.
            </p>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {offers.map((o) => (
                <OfferCard key={o.id} offer={o} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Embedded EMI Calculator */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <EmiCalculator
          key={emiPrice}
          defaultVehiclePrice={emiPrice}
          defaultVehicleName={vehicle.name}
        />
      </section>

      {/* Related Vehicles */}
      {relatedVehicles.length > 0 && (
        <section className="border-t border-slate-200 bg-[#F4F5F7] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 className="font-heading text-2xl font-bold text-[#0B192C]">
              Related Mahindra Vehicles
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedVehicles.map((rv) => (
                <VehicleCard key={rv.id} vehicle={rv} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function SpecBox({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        <Icon className="h-4 w-4 text-[#E31837]" />
        {label}
      </div>
      <div className="mt-1.5 text-sm font-semibold text-[#0B192C]">
        {value || "Contact dealership"}
      </div>
    </div>
  );
}

function FeatureListCard({
  icon: Icon,
  title,
  items,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E31837]/10 text-[#E31837]">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-heading text-base font-bold text-[#0B192C]">
          {title}
        </h3>
      </div>
      <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
        {items.length > 0 ? (
          items.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E31837]" />
              <span>{item}</span>
            </li>
          ))
        ) : (
          <li className="text-xs text-slate-400">
            Update features via the Admin Dashboard.
          </li>
        )}
      </ul>
    </div>
  );
}
