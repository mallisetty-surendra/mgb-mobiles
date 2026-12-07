import { Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import type { DealershipLocation } from "@/lib/types";

export function LocationCard({
  location,
  showMap = true,
}: {
  location: DealershipLocation;
  showMap?: boolean;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {showMap && location.mapEmbedUrl && (
        <div className="aspect-[16/8] w-full bg-slate-100">
          <iframe
            src={location.mapEmbedUrl}
            title={location.name}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
          />
        </div>
      )}

      <div className="p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#E31837]/10 px-3 py-0.5 text-[11px] font-semibold text-[#E31837]">
            {location.type}
          </span>
          {location.isPrimary && (
            <span className="rounded-full bg-[#0B192C] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Main Hub
            </span>
          )}
        </div>

        <h3 className="mt-3 font-heading text-lg font-bold text-[#0B192C]">
          {location.name}
        </h3>

        <div className="mt-3 space-y-2.5 text-sm text-slate-600">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E31837]" />
            <span>
              {[location.address, location.city].filter(Boolean).join(", ")}
              {location.pincode ? ` – ${location.pincode}` : ""}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 shrink-0 text-[#E31837]" />
            <a
              href={`tel:${location.phone.replace(/\s+/g, "")}`}
              className="font-semibold text-[#0B192C] hover:text-[#E31837]"
            >
              {location.phone}
            </a>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 text-[#0B192C]" />
            <span>{location.businessHours}</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <a
            href={location.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B192C] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <Navigation className="h-3.5 w-3.5" />
            Get Directions
          </a>
          <a
            href={`tel:${location.phone.replace(/\s+/g, "")}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0B192C] transition hover:border-[#0B192C]"
          >
            <Phone className="h-3.5 w-3.5 text-[#E31837]" />
            Call Now
          </a>
          <a
            href={`https://wa.me/${location.whatsapp}?text=${encodeURIComponent(
              `Hello ${location.name}, I would like assistance.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
