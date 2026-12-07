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
  return NextResponse.json({
    settings: getSiteSettings(),
    banners: getHeroBanners(false),
    categories: getCategories(false),
    vehicles: getVehicles(false),
    offers: getOffers(false),
    locations: getLocations(false),
    testimonials: getTestimonials(false),
  });
}
