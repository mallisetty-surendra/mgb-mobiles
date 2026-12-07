import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getCategories,
  getEnquiries,
  getHeroBanners,
  getLocations,
  getOffers,
  getServiceBookings,
  getSiteSettings,
  getTestDriveBookings,
  getTestimonials,
  getVehicles,
} from "@/lib/db";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    settings: getSiteSettings(),
    banners: getHeroBanners(true),
    categories: getCategories(true),
    vehicles: getVehicles(true),
    offers: getOffers(true),
    locations: getLocations(true),
    testimonials: getTestimonials(true),
    testDrives: getTestDriveBookings(),
    serviceBookings: getServiceBookings(),
    enquiries: getEnquiries(),
  });
}
