import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteVehicle, getVehicles, saveVehicle } from "@/lib/db";
import type { VehicleLabel } from "@/lib/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ vehicles: await getVehicles(true) });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  const vehicle = await saveVehicle({
    slug: String(b.slug || ""),
    name: String(b.name || "").trim(),
    categorySlug: String(b.categorySlug || "suvs"),
    tagline: String(b.tagline || ""),
    startingPrice: Number(b.startingPrice || 0),
    priceDisplay: String(b.priceDisplay || ""),
    fuelTypes: Array.isArray(b.fuelTypes) ? (b.fuelTypes as string[]) : [],
    transmissions: Array.isArray(b.transmissions) ? (b.transmissions as string[]) : [],
    seatingCapacity: String(b.seatingCapacity || ""),
    mileageOrRange: String(b.mileageOrRange || ""),
    engineSpec: String(b.engineSpec || ""),
    powerSpec: String(b.powerSpec || ""),
    torqueSpec: String(b.torqueSpec || ""),
    safetyNote: String(b.safetyNote || ""),
    primaryImage: String(b.primaryImage || "/images/vehicles/scorpio-n.png"),
    exteriorImages: Array.isArray(b.exteriorImages) ? (b.exteriorImages as string[]) : [],
    interiorImages: Array.isArray(b.interiorImages) ? (b.interiorImages as string[]) : [],
    colors: Array.isArray(b.colors) ? b.colors : [],
    variants: Array.isArray(b.variants) ? b.variants : [],
    safetyFeatures: Array.isArray(b.safetyFeatures) ? (b.safetyFeatures as string[]) : [],
    interiorFeatures: Array.isArray(b.interiorFeatures) ? (b.interiorFeatures as string[]) : [],
    techFeatures: Array.isArray(b.techFeatures) ? (b.techFeatures as string[]) : [],
    brochureUrl: String(b.brochureUrl || ""),
    labels: Array.isArray(b.labels) ? (b.labels as VehicleLabel[]) : [],
    popularityScore: Number(b.popularityScore ?? 50),
    isActive: b.isActive === undefined ? true : Boolean(b.isActive),
  });
  revalidatePath("/", "layout");
  revalidatePath("/vehicles");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ vehicle }, { status: 201 });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  if (!b.id) return NextResponse.json({ error: "Missing vehicle id" }, { status: 400 });
  const vehicle = await saveVehicle({
    id: Number(b.id),
    slug: String(b.slug || ""),
    name: String(b.name || "").trim(),
    categorySlug: String(b.categorySlug || "suvs"),
    tagline: String(b.tagline || ""),
    startingPrice: Number(b.startingPrice || 0),
    priceDisplay: String(b.priceDisplay || ""),
    fuelTypes: Array.isArray(b.fuelTypes) ? (b.fuelTypes as string[]) : [],
    transmissions: Array.isArray(b.transmissions) ? (b.transmissions as string[]) : [],
    seatingCapacity: String(b.seatingCapacity || ""),
    mileageOrRange: String(b.mileageOrRange || ""),
    engineSpec: String(b.engineSpec || ""),
    powerSpec: String(b.powerSpec || ""),
    torqueSpec: String(b.torqueSpec || ""),
    safetyNote: String(b.safetyNote || ""),
    primaryImage: String(b.primaryImage || "/images/vehicles/scorpio-n.png"),
    exteriorImages: Array.isArray(b.exteriorImages) ? (b.exteriorImages as string[]) : [],
    interiorImages: Array.isArray(b.interiorImages) ? (b.interiorImages as string[]) : [],
    colors: Array.isArray(b.colors) ? b.colors : [],
    variants: Array.isArray(b.variants) ? b.variants : [],
    safetyFeatures: Array.isArray(b.safetyFeatures) ? (b.safetyFeatures as string[]) : [],
    interiorFeatures: Array.isArray(b.interiorFeatures) ? (b.interiorFeatures as string[]) : [],
    techFeatures: Array.isArray(b.techFeatures) ? (b.techFeatures as string[]) : [],
    brochureUrl: String(b.brochureUrl || ""),
    labels: Array.isArray(b.labels) ? (b.labels as VehicleLabel[]) : [],
    popularityScore: Number(b.popularityScore ?? 50),
    isActive: Boolean(b.isActive),
  });
  revalidatePath("/", "layout");
  revalidatePath("/vehicles");
  revalidatePath(`/vehicles/${vehicle.slug}`);
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ vehicle });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteVehicle(id);
  revalidatePath("/", "layout");
  revalidatePath("/vehicles");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true });
}
