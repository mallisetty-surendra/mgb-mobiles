import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  createServiceBooking,
  getServiceBookings,
  updateServiceStatus,
} from "@/lib/db";
import { appendLeadToGoogleSheet } from "@/lib/google-sheets";
import { normalizeIndianMobile } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ bookings: await getServiceBookings() });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const customerName = String(body.customerName || "").trim();
    const mobile = normalizeIndianMobile(String(body.mobile || ""));
    const vehicleModel = String(body.vehicleModel || "").trim();
    const registrationNumber = String(body.registrationNumber || "").trim().toUpperCase();
    const serviceType = String(body.serviceType || "").trim();
    const preferredCentre = String(body.preferredCentre || "").trim();
    const preferredDate = String(body.preferredDate || "").trim();
    const comments = String(body.comments || "").trim();

    if (!customerName || !vehicleModel || !registrationNumber || !serviceType || !preferredCentre || !preferredDate) {
      return NextResponse.json(
        { error: "Please fill in all required service booking fields." },
        { status: 400 }
      );
    }
    if (!mobile) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    const booking = await createServiceBooking({
      customerName,
      mobile: `+91 ${mobile}`,
      vehicleModel,
      registrationNumber,
      serviceType,
      preferredCentre,
      preferredDate,
      comments,
    });

    await appendLeadToGoogleSheet({
      referenceId: `SRV-${booking.id}`,
      leadType: "Service Booking",
      fullName: booking.customerName,
      mobile: booking.mobile,
      vehicleName: booking.vehicleModel,
      categoryOrService: booking.serviceType,
      preferredShowroom: booking.preferredCentre,
      preferredDate: booking.preferredDate,
      registrationNumber: booking.registrationNumber,
      message: booking.comments,
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit service booking." },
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
    status?: "Pending" | "Confirmed" | "In Service" | "Completed" | "Cancelled";
  };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Missing id or status" }, { status: 400 });
  }
  await updateServiceStatus(Number(body.id), body.status);
  return NextResponse.json({ ok: true });
}
