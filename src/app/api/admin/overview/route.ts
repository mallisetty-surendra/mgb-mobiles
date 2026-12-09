import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getCategories,
  getDbStorageMode,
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

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [
    settings,
    banners,
    categories,
    vehicles,
    offers,
    locations,
    testimonials,
    testDrives,
    serviceBookings,
    enquiries,
  ] = await Promise.all([
    getSiteSettings(),
    getHeroBanners(true),
    getCategories(true),
    getVehicles(true),
    getOffers(true),
    getLocations(true),
    getTestimonials(true),
    getTestDriveBookings(),
    getServiceBookings(),
    getEnquiries(),
  ]);
  return NextResponse.json({
    storageMode: getDbStorageMode(),
    settings,
    banners,
    categories,
    vehicles,
    offers,
    locations,
    testimonials,
    testDrives,
    serviceBookings,
    enquiries,
  });
}
