"use client";

import { CheckCircle2, Loader2, MessageCircle, PhoneCall, X } from "lucide-react";
import React, { createContext, useContext, useEffect, useState } from "react";
import type {
  Category,
  DealershipLocation,
  EnquiryType,
  SiteSettings,
  Vehicle,
} from "@/lib/types";
import { ENQUIRY_CITIES, isValidIndianMobile } from "@/lib/validators";

interface EnquiryModalOptions {
  enquiryType?: EnquiryType;
  vehicleName?: string;
  offerTitle?: string;
  title?: string;
  subtitle?: string;
}

interface ModalContextValue {
  openEnquiryModal: (opts?: EnquiryModalOptions) => void;
  settings: SiteSettings;
}

const ModalContext = createContext<ModalContextValue | null>(null);

export function useDealershipModals() {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error("useDealershipModals must be used inside DealershipModalProvider");
  }
  return ctx;
}

export function DealershipModalProvider({
  children,
  vehicles,
  settings,
}: {
  children: React.ReactNode;
  categories?: Category[];
  vehicles: Vehicle[];
  locations?: DealershipLocation[];
  settings: SiteSettings;
}) {
  const [enqOptions, setEnqOptions] = useState<EnquiryModalOptions | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setEnqOptions(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <ModalContext.Provider
      value={{
        openEnquiryModal: (opts = {}) => {
          setEnqOptions(opts);
        },
        settings,
      }}
    >
      {children}

      {/* Floating Quick WhatsApp & Call Bar on Mobile/Desktop */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5">
        <a
          href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
            "Hello MGB Mobiles Anantapur, I would like to enquire about Mahindra vehicles."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:scale-105 hover:bg-emerald-700"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
        <a
          href={`tel:${settings.primaryPhone.replace(/\s+/g, "")}`}
          aria-label="Call MGB Mobiles"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0B192C] text-white shadow-lg transition hover:scale-105 hover:bg-[#E31837]"
        >
          <PhoneCall className="h-5 w-5" />
        </a>
      </div>

      {/* Enquiry / Callback Popup Modal */}
      {enqOptions && (
        <EnquiryModal
          options={enqOptions}
          vehicles={vehicles}
          onClose={() => setEnqOptions(null)}
        />
      )}
    </ModalContext.Provider>
  );
}

function EnquiryModal({
  options,
  vehicles,
  onClose,
}: {
  options: EnquiryModalOptions;
  vehicles: Vehicle[];
  onClose: () => void;
}) {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [vehicleName, setVehicleName] = useState(
    options.vehicleName || vehicles[0]?.name || ""
  );
  const [city, setCity] = useState("Anantapur");
  const [message, setMessage] = useState(
    options.offerTitle ? `Enquiry regarding offer: ${options.offerTitle}` : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!isValidIndianMobile(mobile)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryType: options.enquiryType || "General",
          fullName,
          mobile,
          email,
          vehicleName,
          offerTitle: options.offerTitle || "",
          city,
          message,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close enquiry modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <span className="inline-block rounded-full bg-[#0B192C]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#0B192C]">
          {options.enquiryType === "Callback" ? "Request Callback" : "Sales Enquiry"}
        </span>
        <h2 className="mt-2 text-xl font-bold text-[#0B192C]">
          {options.title || "Enquire with MGB Mobiles"}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {options.subtitle ||
            "Share your details and our Mahindra sales advisor in Anantapur will connect with you."}
        </p>

        {done ? (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h3 className="mt-2.5 text-base font-semibold text-[#0B192C]">
              Thank You! Enquiry Received
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Our MGB Mobiles representative will reach out to you shortly on{" "}
              <span className="font-semibold">{mobile}</span>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded-lg bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit Indian mobile"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  City / Town
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
                >
                  {ENQUIRY_CITIES.map((cityOption) => (
                    <option key={cityOption} value={cityOption}>
                      {cityOption}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Interested Vehicle
                </label>
                <select
                  value={vehicleName}
                  onChange={(e) => setVehicleName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
                >
                  <option value="">General Enquiry</option>
                  {vehicles.map((v) => (
                    <option key={v.slug} value={v.name}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Message / Variant Preference
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us your preferred variant, exchange car, or finance requirement..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#E31837] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E31837] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C0122D] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Enquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
