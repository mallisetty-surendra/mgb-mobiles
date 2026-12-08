import { NextResponse } from "next/server";
import {
  getCategories,
  getHeroBanners,
  getLocations,
  getOffers,
  getSiteSettings,
  getTestimonials,
  getVehicles,
} from "@/lib/db";

export async function GET() {
  const [settings, banners, categories, vehicles, offers, locations, testimonials] =
    await Promise.all([
      getSiteSettings(),
      getHeroBanners(false),
      getCategories(false),
      getVehicles(false),
      getOffers(false),
      getLocations(false),
      getTestimonials(false),
    ]);
  return NextResponse.json({
    settings,
    banners,
    categories,
    vehicles,
    offers,
    locations,
    testimonials,
  });
}
