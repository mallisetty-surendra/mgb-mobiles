import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  createTestDriveBooking,
  getTestDriveBookings,
  updateTestDriveStatus,
} from "@/lib/db";
import { appendLeadToGoogleSheet } from "@/lib/google-sheets";
import { normalizeIndianMobile } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ bookings: await getTestDriveBookings() });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const fullName = String(body.fullName || "").trim();
    const rawMobile = String(body.mobile || "").trim();
    const mobile = normalizeIndianMobile(rawMobile);
    const email = String(body.email || "").trim();
    const categorySlug = String(body.categorySlug || "").trim();
    const vehicleName = String(body.vehicleName || "").trim();
    const preferredShowroom = String(body.preferredShowroom || "").trim();
    const preferredDate = String(body.preferredDate || "").trim();
    const preferredTime = String(body.preferredTime || "").trim();
    const city = String(body.city || "").trim();
    const consent = Boolean(body.consent);

    if (!fullName || !vehicleName || !preferredShowroom || !preferredDate || !preferredTime || !city) {
      return NextResponse.json(
        { error: "Please complete all required booking fields." },
        { status: 400 }
      );
    }
    if (!mobile) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }
    if (!consent) {
      return NextResponse.json(
        { error: "Please accept the consent checkbox to submit your request." },
        { status: 400 }
      );
    }

    const booking = await createTestDriveBooking({
      fullName,
      mobile: `+91 ${mobile}`,
      email,
      categorySlug,
      vehicleName,
      preferredShowroom,
      preferredDate,
      preferredTime,
      city,
      consent,
    });

    await appendLeadToGoogleSheet({
      referenceId: `TD-${booking.id}`,
      leadType: "Test Drive",
      fullName: booking.fullName,
      mobile: booking.mobile,
      email: booking.email,
      city: booking.city,
      vehicleName: booking.vehicleName,
      categoryOrService: booking.categorySlug,
      preferredShowroom: booking.preferredShowroom,
      preferredDate: booking.preferredDate,
      preferredTime: booking.preferredTime,
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to save test drive booking." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    id?: number;
    status?: "Pending" | "Confirmed" | "Completed" | "Cancelled";
    notes?: string;
  };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Missing id or status" }, { status: 400 });
  }
  await updateTestDriveStatus(Number(body.id), body.status, body.notes);
  return NextResponse.json({ ok: true });
}
