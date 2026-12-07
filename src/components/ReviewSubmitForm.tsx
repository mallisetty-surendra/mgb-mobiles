"use client";

import { CheckCircle2, Loader2, Star } from "lucide-react";
import { useState } from "react";
import type { Vehicle } from "@/lib/types";

export function ReviewSubmitForm({ vehicles }: { vehicles: Vehicle[] }) {
  const [customerName, setCustomerName] = useState("");
  const [location, setLocation] = useState("Anantapur");
  const [vehiclePurchased, setVehiclePurchased] = useState(
    vehicles[0]?.name || "Mahindra Scorpio N"
  );
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          location,
          vehiclePurchased,
          rating,
          review,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to submit review.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h4 className="mt-2 font-heading text-base font-bold text-[#0B192C]">
          Thank You for Your Feedback!
        </h4>
        <p className="mt-1 text-xs text-slate-600">
          Your review has been submitted and will appear publicly once verified by
          MGB Mobiles dealership staff.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
    >
      <h3 className="font-heading text-lg font-bold text-[#0B192C]">
        Share Your MGB Mobiles Experience
      </h3>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-3.5 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#E31837] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            City / Area
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#E31837] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Mahindra Model
          </label>
          <select
            value={vehiclePurchased}
            onChange={(e) => setVehiclePurchased(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#E31837] focus:outline-none"
          >
            {vehicles.map((v) => (
              <option key={v.slug} value={v.name}>
                {v.name}
              </option>
            ))}
            <option value="Mahindra Service Customer">
              Mahindra Service Customer
            </option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Rating
        </label>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} stars`}
              className="p-0.5"
            >
              <Star
                className={`h-5 w-5 ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Your Review *
        </label>
        <textarea
          rows={3}
          required
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder="Tell us about your showroom, delivery, or service experience..."
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#E31837] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-lg bg-[#0B192C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E31837] disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Submit Review
      </button>
    </form>
  );
}
