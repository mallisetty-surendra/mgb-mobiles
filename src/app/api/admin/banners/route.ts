import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteHeroBanner, saveHeroBanner } from "@/lib/db";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  const banner = await saveHeroBanner({
    title: String(b.title || "Your Journey Begins with MGB Mobiles"),
    subtitle: String(b.subtitle || ""),
    vehicleName: String(b.vehicleName || ""),
    badgeText: String(b.badgeText || ""),
    imageUrl: String(b.imageUrl || "/images/banners/scorpio-n-hero-clean.png"),
    primaryCtaLabel: String(b.primaryCtaLabel || "Explore Vehicles"),
    primaryCtaHref: String(b.primaryCtaHref || "/vehicles"),
    secondaryCtaLabel: String(b.secondaryCtaLabel || "Contact Us"),
    secondaryCtaHref: String(b.secondaryCtaHref || "/contact"),
    sortOrder: Number(b.sortOrder ?? 1),
    isActive: b.isActive === undefined ? true : Boolean(b.isActive),
  });
  revalidatePath("/");
  return NextResponse.json({ banner }, { status: 201 });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  if (!b.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const banner = await saveHeroBanner({
    id: Number(b.id),
    title: String(b.title || "Your Journey Begins with MGB Mobiles"),
    subtitle: String(b.subtitle || ""),
    vehicleName: String(b.vehicleName || ""),
    badgeText: String(b.badgeText || ""),
    imageUrl: String(b.imageUrl || "/images/banners/scorpio-n-hero-clean.png"),
    primaryCtaLabel: String(b.primaryCtaLabel || "Explore Vehicles"),
    primaryCtaHref: String(b.primaryCtaHref || "/vehicles"),
    secondaryCtaLabel: String(b.secondaryCtaLabel || "Contact Us"),
    secondaryCtaHref: String(b.secondaryCtaHref || "/contact"),
    sortOrder: Number(b.sortOrder ?? 1),
    isActive: Boolean(b.isActive),
  });
  revalidatePath("/");
  return NextResponse.json({ banner });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteHeroBanner(id);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
