"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { HeroBanner } from "@/lib/types";

export function HeroSlider({ banners }: { banners: HeroBanner[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = banners.length > 0 ? banners : [];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      if (!document.hidden) {
        setActiveIndex((prev) => (prev + 1) % slides.length);
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [slides.length, activeIndex]);

  if (slides.length === 0) return null;

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      className="relative w-full overflow-hidden bg-[#0A0A0A]"
      aria-label="Featured Mahindra Vehicles"
    >
      {/* Slides Container (1920x829 exact ratio via inline styles for instant HMR & zero collapse) */}
      <div
        className="relative w-full"
        style={{ maxWidth: "1920px", margin: "0 auto" }}
      >
        {/* In-flow aspect ratio spacer: 829 / 1920 = 43.177083% */}
        <div
          aria-hidden="true"
          style={{ paddingTop: "43.177083%", minHeight: "240px", width: "100%" }}
        />
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === activeIndex
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none"
            }`}
          >
            <img
              src={slide.imageUrl}
              alt={`${slide.vehicleName} at MGB Mobiles Mahindra Showroom Anantapur`}
              className="h-full w-full object-cover object-center"
            />
          </div>
        ))}

        <h1 className="sr-only">
          Mahindra Car Showroom in Anantapur – MGB Mobiles
        </h1>

        {/* Manual Navigation Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/25 bg-black/45 p-2.5 text-white backdrop-blur-xs transition hover:bg-[#E31837] sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/25 bg-black/45 p-2.5 text-white backdrop-blur-xs transition hover:bg-[#E31837] sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Pagination Indicators */}
        {slides.length > 1 && (
          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show ${slide.vehicleName}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-8 bg-[#E31837]"
                    : "w-2.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
