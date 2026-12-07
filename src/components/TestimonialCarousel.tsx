"use client";

import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useEffect, useState } from "react";
import type { Testimonial } from "@/lib/types";

export function TestimonialCarousel({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || testimonials.length <= 1) return;
    const timer = setInterval(() => {
      if (!document.hidden) {
        setIndex((i) => (i + 1) % testimonials.length);
      }
    }, 4500);
    return () => clearInterval(timer);
  }, [paused, testimonials.length, index]);

  if (testimonials.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Customer testimonials can be added and approved from the Admin Dashboard.
      </div>
    );
  }

  const prev = () =>
    setIndex((i) => (i - 1 + testimonials.length) % testimonials.length);
  const next = () => setIndex((i) => (i + 1) % testimonials.length);

  // Show 3 cards on desktop starting from current index
  const visible = Array.from(
    { length: Math.min(3, testimonials.length) },
    (_, offset) => testimonials[(index + offset) % testimonials.length]
  );

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < item.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-200"
                      }`}
                    />
                  ))}
                </div>
                <Quote className="h-5 w-5 text-[#E31837]/30" />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                “{item.review}”
              </p>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="font-heading text-sm font-bold text-[#0B192C]">
                {item.customerName}
              </div>
              <div className="text-xs text-slate-500">
                {item.location}
                {item.vehiclePurchased ? ` • ${item.vehiclePurchased}` : ""}
              </div>
            </div>
          </article>
        ))}
      </div>

      {testimonials.length > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous testimonial"
            className="rounded-full border border-slate-300 bg-white p-2 text-[#0B192C] hover:border-[#E31837] hover:text-[#E31837]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex gap-1.5">
            {testimonials.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Testimonial ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-6 bg-[#E31837]" : "w-2 bg-slate-300"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label="Next testimonial"
            className="rounded-full border border-slate-300 bg-white p-2 text-[#0B192C] hover:border-[#E31837] hover:text-[#E31837]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
