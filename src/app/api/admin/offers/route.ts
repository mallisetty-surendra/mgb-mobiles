import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteOffer, saveOffer } from "@/lib/db";
import type { OfferType } from "@/lib/types";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  const offer = await saveOffer({
    title: String(b.title || "").trim(),
    offerType: String(b.offerType || "Cash Benefit") as OfferType,
    vehicleSlug: String(b.vehicleSlug || ""),
    vehicleName: String(b.vehicleName || ""),
    imageUrl: String(b.imageUrl || "/images/banners/scorpio-n-hero.webp"),
    offerAmount: String(b.offerAmount || ""),
    description: String(b.description || ""),
    validUntil: String(b.validUntil || "2027-01-31"),
    terms: String(b.terms || "*Terms and conditions apply."),
    isActive: b.isActive === undefined ? true : Boolean(b.isActive),
  });
  revalidatePath("/", "layout");
  return NextResponse.json({ offer }, { status: 201 });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  if (!b.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const offer = await saveOffer({
    id: Number(b.id),
    title: String(b.title || "").trim(),
    offerType: String(b.offerType || "Cash Benefit") as OfferType,
    vehicleSlug: String(b.vehicleSlug || ""),
    vehicleName: String(b.vehicleName || ""),
    imageUrl: String(b.imageUrl || "/images/banners/scorpio-n-hero.webp"),
    offerAmount: String(b.offerAmount || ""),
    description: String(b.description || ""),
    validUntil: String(b.validUntil || "2027-01-31"),
    terms: String(b.terms || "*Terms and conditions apply."),
    isActive: Boolean(b.isActive),
  });
  revalidatePath("/", "layout");
  return NextResponse.json({ offer });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteOffer(id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
