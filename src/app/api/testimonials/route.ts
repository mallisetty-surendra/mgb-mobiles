import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteTestimonial, getTestimonials, saveTestimonial } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ testimonials: await getTestimonials(false) });
}

export async function POST(req: Request) {
  const isAdmin = await isAdminAuthenticated();
  const body = (await req.json()) as Record<string, unknown>;
  const customerName = String(body.customerName || "").trim();
  const location = String(body.location || "Anantapur").trim();
  const vehiclePurchased = String(body.vehiclePurchased || "").trim();
  const review = String(body.review || "").trim();
  const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));

  if (!customerName || !review) {
    return NextResponse.json(
      { error: "Customer name and review are required." },
      { status: 400 }
    );
  }

  const saved = await saveTestimonial({
    customerName,
    location,
    vehiclePurchased,
    review,
    rating,
    isApproved: isAdmin ? Boolean(body.isApproved ?? true) : false,
    isActive: isAdmin ? Boolean(body.isActive ?? true) : true,
  });
  return NextResponse.json({ testimonial: saved, pendingApproval: !isAdmin }, { status: 201 });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Record<string, unknown>;
  const saved = await saveTestimonial({
    id: body.id ? Number(body.id) : undefined,
    customerName: String(body.customerName || "").trim(),
    location: String(body.location || "").trim(),
    vehiclePurchased: String(body.vehiclePurchased || "").trim(),
    review: String(body.review || "").trim(),
    rating: Math.min(5, Math.max(1, Number(body.rating || 5))),
    isApproved: Boolean(body.isApproved),
    isActive: Boolean(body.isActive),
  });
  return NextResponse.json({ testimonial: saved });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteTestimonial(id);
  return NextResponse.json({ ok: true });
}
