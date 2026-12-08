import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteLocation, saveLocation } from "@/lib/db";
import type { DealershipLocation } from "@/lib/types";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  const location = await saveLocation({
    name: String(b.name || "").trim(),
    type: String(b.type || "Showroom & Service") as DealershipLocation["type"],
    address: String(b.address || ""),
    city: String(b.city || ""),
    pincode: String(b.pincode || ""),
    phone: String(b.phone || ""),
    whatsapp: String(b.whatsapp || ""),
    businessHours: String(b.businessHours || ""),
    mapEmbedUrl: String(b.mapEmbedUrl || ""),
    directionsUrl: String(b.directionsUrl || ""),
    isPrimary: Boolean(b.isPrimary),
    isActive: b.isActive === undefined ? true : Boolean(b.isActive),
  });
  revalidatePath("/", "layout");
  revalidatePath("/contact");
  return NextResponse.json({ location }, { status: 201 });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  if (!b.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const location = await saveLocation({
    id: Number(b.id),
    name: String(b.name || "").trim(),
    type: String(b.type || "Showroom & Service") as DealershipLocation["type"],
    address: String(b.address || ""),
    city: String(b.city || ""),
    pincode: String(b.pincode || ""),
    phone: String(b.phone || ""),
    whatsapp: String(b.whatsapp || ""),
    businessHours: String(b.businessHours || ""),
    mapEmbedUrl: String(b.mapEmbedUrl || ""),
    directionsUrl: String(b.directionsUrl || ""),
    isPrimary: Boolean(b.isPrimary),
    isActive: Boolean(b.isActive),
  });
  revalidatePath("/", "layout");
  revalidatePath("/contact");
  return NextResponse.json({ location });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteLocation(id);
  revalidatePath("/", "layout");
  revalidatePath("/contact");
  return NextResponse.json({ ok: true });
}
