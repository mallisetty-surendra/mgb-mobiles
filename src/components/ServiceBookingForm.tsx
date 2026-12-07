"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { DealershipLocation, Vehicle } from "@/lib/types";
import { isValidIndianMobile } from "@/lib/validators";

const SERVICE_TYPES = [
  "Periodic Maintenance",
  "General Vehicle Service",
  "Vehicle Repair & Diagnostics",
  "Genuine Spare Parts Enquiry",
  "Vehicle Multi-Point Inspection",
  "Customer Support / Warranty Query",
];

export function ServiceBookingForm({
  vehicles,
  locations,
}: {
  vehicles: Vehicle[];
  locations: DealershipLocation[];
}) {
  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [vehicleModel, setVehicleModel] = useState(
    vehicles[0]?.name || "Mahindra Scorpio N"
  );
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0]);
  const [preferredCentre, setPreferredCentre] = useState(
    locations[0]?.name || "MGB Mobiles – Main Mahindra Showroom & Service Centre"
  );
  const [preferredDate, setPreferredDate] = useState("");
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookingId, setBookingId] = useState<number | null>(null);

  useEffect(() => {
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    setPreferredDate(tmr.toISOString().slice(0, 10));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!isValidIndianMobile(mobile)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/service-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          mobile,
          vehicleModel,
          registrationNumber,
          serviceType,
          preferredCentre,
          preferredDate,
          comments,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        booking?: { id: number };
      };
      if (!res.ok) {
        setError(data.error || "Unable to submit service booking.");
        return;
      }
      setBookingId(data.booking?.id ?? 1);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (bookingId !== null) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
        <h3 className="mt-3 text-lg font-bold text-[#0B192C]">
          Service Request Logged (#SRV-{bookingId})
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Your {serviceType} request for{" "}
          <span className="font-semibold">{vehicleModel}</span> (
          {registrationNumber.toUpperCase()}) is pending confirmation from our
          service advisor.
        </p>
        <button
          type="button"
          onClick={() => {
            setBookingId(null);
            setCustomerName("");
            setMobile("");
            setRegistrationNumber("");
            setComments("");
          }}
          className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B192C]"
        >
          Book Another Service
        </button>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#E31837] focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Customer Name *
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>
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
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Vehicle Model *
          </label>
          <select
            value={vehicleModel}
            onChange={(e) => setVehicleModel(e.target.value)}
            className={inputClass}
          >
            {vehicles.map((v) => (
              <option key={v.slug} value={v.name}>
                {v.name}
              </option>
            ))}
            <option value="Other Mahindra Model">Other Mahindra Model</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Registration Number *
          </label>
          <input
            type="text"
            required
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
            placeholder="e.g. AP 02 AB 1234"
            className={`${inputClass} uppercase`}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Service Type *
          </label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            className={inputClass}
          >
            {SERVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Preferred Service Centre *
          </label>
          <select
            value={preferredCentre}
            onChange={(e) => setPreferredCentre(e.target.value)}
            className={inputClass}
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.name}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Preferred Date *
          </label>
          <input
            type="date"
            required
            min={new Date().toISOString().slice(0, 10)}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Additional Comments
          </label>
          <textarea
            rows={3}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Share odometer reading, specific concerns, or pick-up/drop query..."
            className={inputClass}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E31837] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C0122D] disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Book Vehicle Service
      </button>
    </form>
  );
}
