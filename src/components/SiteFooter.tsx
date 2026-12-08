import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { SECONDARY_PHONE } from "@/lib/seo";
import type { Category, DealershipLocation, SiteSettings } from "@/lib/types";

export function SiteFooter({
  categories,
  locations,
  settings,
}: {
  categories: Category[];
  locations: DealershipLocation[];
  settings: SiteSettings;
}) {
  const locationsList = locations.length > 0 ? locations : [];

  return (
    <footer className="bg-[#0A0A0A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 rounded-xl bg-white p-3">
              <img
                src="/images/mgb-logo.jpg"
                alt="MGB Mobiles Logo"
                className="h-16 w-auto object-contain sm:h-20"
              />
              <div className="border-l border-slate-200 pl-3">
                <div className="font-heading text-sm font-bold text-[#0B192C]">
                  MGB Mobiles
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Anantapur, AP
                </div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Authorized Mahindra dealership for SUVs, Electric SUVs, and Commercial
              Vehicles in Anantapur &amp; Hindupur, Andhra Pradesh.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Clock className="h-4 w-4 text-[#E31837]" />
              <span>{settings.businessHours}</span>
            </div>
          </div>

          {/* Explore Vehicles */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Explore Vehicles
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/vehicles?category=${cat.slug}`}
                    className="transition hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/vehicles" className="text-[#E31837] hover:underline">
                  All Mahindra Vehicles
                </Link>
              </li>
            </ul>
          </div>

          {/* Dealership Services */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/finance" className="transition hover:text-white">
                  Finance & EMI Calculator
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-white">
                  About MGB Mobiles
                </Link>
              </li>
              <li>
                <Link
                  href="/locations/nh44-kakkalapalli-anantapur"
                  className="transition hover:text-white"
                >
                  NH-44 Kakkalapalli Showroom
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-white">
                  Contact &amp; Directions
                </Link>
              </li>
            </ul>
          </div>

          {/* Showroom Contact */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Showrooms &amp; Contact
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              {locationsList.map((loc) => (
                <div key={loc.id} className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E31837]" />
                  <span className="text-slate-400">
                    <strong className="text-slate-200">
                      {loc.isPrimary ? "Anantapur" : loc.city.split(",")[0]}:
                    </strong>{" "}
                    {[loc.address, loc.city].filter(Boolean).join(", ")}
                    {loc.pincode ? ` – ${loc.pincode}` : ""}
                  </span>
                </div>
              ))}
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E31837]" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <a
                    href={`tel:${settings.primaryPhone.replace(/\s+/g, "")}`}
                    className="font-medium text-white hover:text-[#E31837]"
                  >
                    {settings.primaryPhone}
                  </a>
                  <span className="text-slate-600">/</span>
                  <a
                    href={`tel:${SECONDARY_PHONE.replace(/\s+/g, "")}`}
                    className="font-medium text-white hover:text-[#E31837]"
                  >
                    {SECONDARY_PHONE}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#E31837]" />
                <a
                  href={`mailto:${settings.email}`}
                  className="text-slate-400 hover:text-white"
                >
                  {settings.email}
                </a>
              </div>
              <p className="pt-1 text-xs leading-relaxed text-slate-500">
                Serving Anantapur, Anantapuram (అనంతపురం), Dharmavaram, Hindupur,
                Tadipatri, Guntakal, Kadiri &amp; Rayalaseema.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} MGB Mobiles – Authorized Mahindra Dealer,
            Anantapur &amp; Hindupur. *Ex-showroom prices &amp; terms apply.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-slate-300 transition hover:border-[#E31837] hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#E31837]" />
            Dealership Admin Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
