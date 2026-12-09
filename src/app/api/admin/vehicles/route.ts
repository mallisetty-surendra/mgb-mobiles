import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteVehicle,
  getVehicleBySlug,
  getVehicles,
  saveVehicle,
} from "@/lib/db";
import type { VehicleLabel } from "@/lib/types";
import { slugify } from "@/lib/validators";

function formatSaveError(err: unknown): { message: string; status: number } {
  const msg = err instanceof Error ? err.message : "Failed to save vehicle.";
  if (/unique|duplicate key/i.test(msg)) {
    return {
      message:
        "A vehicle with this URL slug already exists. Edit the existing model or enter a different URL Slug.",
      status: 409,
    };
  }
  return { message: msg, status: 500 };
}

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
  try {
    const b = (await req.json()) as Record<string, unknown>;
    const name = String(b.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Vehicle name is required." },
        { status: 400 }
      );
    }
    const slug = slugify(String(b.slug || name));
    if (!slug) {
      return NextResponse.json(
        { error: "Please enter a valid vehicle name or URL slug." },
        { status: 400 }
      );
    }

    const existing = await getVehicleBySlug(slug, true);
    if (existing) {
      return NextResponse.json(
        {
          error: `"${existing.name}" (slug: ${slug}) already exists in the catalog. Click Edit on the existing row, or change the URL Slug to create a separate model.`,
        },
        { status: 409 }
      );
    }

    const vehicle = await saveVehicle({
      slug,
      name,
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
    revalidatePath(`/vehicles/${vehicle.slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ vehicle }, { status: 201 });
  } catch (err) {
    const { message, status } = formatSaveError(err);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const b = (await req.json()) as Record<string, unknown>;
    if (!b.id) {
      return NextResponse.json({ error: "Missing vehicle id" }, { status: 400 });
    }
    const name = String(b.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Vehicle name is required." },
        { status: 400 }
      );
    }
    const slug = slugify(String(b.slug || name));
    const existing = slug ? await getVehicleBySlug(slug, true) : null;
    if (existing && existing.id !== Number(b.id)) {
      return NextResponse.json(
        {
          error: `Another vehicle ("${existing.name}") already uses URL slug "${slug}".`,
        },
        { status: 409 }
      );
    }

    const vehicle = await saveVehicle({
      id: Number(b.id),
      slug,
      name,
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
  } catch (err) {
    const { message, status } = formatSaveError(err);
    return NextResponse.json({ error: message }, { status });
  }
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
