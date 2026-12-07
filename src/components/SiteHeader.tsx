"use client";

import {
  ChevronDown,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Category, SiteSettings } from "@/lib/types";
import { useDealershipModals } from "./DealershipModalProvider";

export function SiteHeader({
  categories,
  settings,
}: {
  categories: Category[];
  settings: SiteSettings;
}) {
  const pathname = usePathname();
  const { openEnquiryModal } = useDealershipModals();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(true);
  const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false);

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors ${
      pathname === href
        ? "text-[#E31837] font-semibold"
        : "text-[#0B192C] hover:text-[#E31837]"
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Subtle Top Dealership Strip */}
      <div className="hidden border-b border-slate-100 bg-[#0B192C] text-xs text-slate-200 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#E31837]" />
              Authorized Mahindra Dealer • NH-44 Highway, Kakkalapalli, Anantapur
            </span>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-slate-300">{settings.businessHours}</span>
            <a
              href={`tel:${settings.primaryPhone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#E31837]"
            >
              <Phone className="h-3.5 w-3.5 text-[#E31837]" />
              {settings.primaryPhone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6">
        {/* Left: Uploaded MGB Mobiles Logo (Unmodified) */}
        <Link href="/" className="flex items-center gap-3 shrink-0" aria-label="MGB Mobiles Home">
          <img
            src="/images/mgb-logo.jpg"
            alt="MGB Mobiles Logo"
            className="h-16 w-auto object-contain sm:h-20"
          />
          <div className="hidden 2xl:flex flex-col leading-tight">
            <span className="font-heading text-base font-bold text-[#0B192C]">
              MGB Mobiles
            </span>
            <span className="text-xs text-slate-500">Anantapur, AP</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary Navigation">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setDesktopDropdownOpen(true)}
            onMouseLeave={() => setDesktopDropdownOpen(false)}
          >
            <Link
              href="/vehicles"
              className={`inline-flex items-center gap-1 py-2 ${navLinkClass("/vehicles")}`}
            >
              Explore Vehicles
              <ChevronDown className="h-4 w-4 transition-transform" />
            </Link>

            {desktopDropdownOpen && (
              <div className="absolute left-0 top-full w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/vehicles?category=${cat.slug}`}
                    onClick={() => setDesktopDropdownOpen(false)}
                    className="flex flex-col rounded-lg px-3 py-2.5 transition hover:bg-slate-50"
                  >
                    <span className="text-sm font-semibold text-[#0B192C]">
                      {cat.name}
                    </span>
                    <span className="text-xs text-slate-500 line-clamp-1">
                      {cat.tagline}
                    </span>
                  </Link>
                ))}
                <div className="mt-1 border-t border-slate-100 pt-1">
                  <Link
                    href="/vehicles"
                    onClick={() => setDesktopDropdownOpen(false)}
                    className="block rounded-lg px-3 py-2 text-xs font-semibold text-[#E31837] hover:bg-[#E31837]/5"
                  >
                    View All Vehicles →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link href="/offers" className={navLinkClass("/offers")}>
            Latest Offers
          </Link>
          <Link href="/finance" className={navLinkClass("/finance")}>
            Finance
          </Link>
          <Link href="/service" className={navLinkClass("/service")}>
            Service
          </Link>
          <Link href="/about" className={navLinkClass("/about")}>
            About Us
          </Link>
          <Link href="/contact" className={navLinkClass("/contact")}>
            Contact Us
          </Link>
        </nav>

        {/* Action Buttons + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => openEnquiryModal({ enquiryType: "General" })}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#E31837] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#C0122D]"
          >
            Enquire Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-[#0B192C] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Hamburger Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav className="space-y-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#0B192C] hover:bg-slate-50"
            >
              Home
            </Link>

            <div>
              <button
                type="button"
                onClick={() => setMobileCatOpen(!mobileCatOpen)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-[#0B192C] hover:bg-slate-50"
              >
                <span>Explore Vehicles</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileCatOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileCatOpen && (
                <div className="ml-3 space-y-1 border-l-2 border-[#E31837]/30 pl-3 py-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/vehicles?category=${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-md px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#E31837]"
                    >
                      {cat.name}
                    </Link>
                  ))}
                  <Link
                    href="/vehicles"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-md px-2.5 py-2 text-xs font-semibold text-[#E31837]"
                  >
                    Browse All Models
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/offers"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#0B192C] hover:bg-slate-50"
            >
              Latest Offers
            </Link>
            <Link
              href="/finance"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#0B192C] hover:bg-slate-50"
            >
              Finance & EMI Calculator
            </Link>
            <Link
              href="/service"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#0B192C] hover:bg-slate-50"
            >
              Service Booking
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#0B192C] hover:bg-slate-50"
            >
              About Us
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#0B192C] hover:bg-slate-50"
            >
              Contact & Showrooms
            </Link>
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openEnquiryModal({ enquiryType: "General" });
              }}
              className="w-full rounded-lg bg-[#E31837] px-3 py-2.5 text-xs font-semibold text-white"
            >
              Enquire Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
