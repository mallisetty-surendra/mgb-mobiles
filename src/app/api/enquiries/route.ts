import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createEnquiry, getEnquiries, updateEnquiryStatus } from "@/lib/db";
import { appendLeadToGoogleSheet } from "@/lib/google-sheets";
import type { EnquiryType } from "@/lib/types";
import { normalizeIndianMobile } from "@/lib/validators";

export const dynamic = "force-dynamic";

function parseOptionalInt(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Math.round(Number(val));
  if (!Number.isFinite(n) || n < 0 || n > 2147483647) return null;
  return n;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ enquiries: await getEnquiries() });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const fullName = String(body.fullName || "").trim();
    const mobile = normalizeIndianMobile(String(body.mobile || ""));
    const enquiryType = (String(body.enquiryType || "General") as EnquiryType);

    if (!fullName) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (!mobile) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    const enquiryInput = {
      enquiryType,
      fullName,
      mobile: `+91 ${mobile}`,
      email: String(body.email || "").trim(),
      vehicleName: String(body.vehicleName || "").trim(),
      offerTitle: String(body.offerTitle || "").trim(),
      loanAmount: parseOptionalInt(body.loanAmount),
      tenureMonths: parseOptionalInt(body.tenureMonths),
      downPayment: parseOptionalInt(body.downPayment),
      city: String(body.city || "").trim(),
      message: String(body.message || "").trim(),
    };

    const savedEnquiry = await createEnquiry(enquiryInput);

    await appendLeadToGoogleSheet({
      referenceId: `ENQ-${savedEnquiry.id}`,
      leadType: `${enquiryInput.enquiryType} Enquiry`,
      fullName: savedEnquiry.fullName,
      mobile: savedEnquiry.mobile,
      email: savedEnquiry.email,
      city: savedEnquiry.city,
      vehicleName: savedEnquiry.vehicleName,
      offerTitle: savedEnquiry.offerTitle,
      loanAmount: savedEnquiry.loanAmount,
      tenureMonths: savedEnquiry.tenureMonths,
      downPayment: savedEnquiry.downPayment,
      message: savedEnquiry.message,
    }).catch((sheetErr) => {
      console.error("[api/enquiries] Google Sheets sync error:", sheetErr);
    });

    return NextResponse.json({ enquiry: savedEnquiry }, { status: 201 });
  } catch (err) {
    console.error("[api/enquiries] POST failed:", err);
    return NextResponse.json(
      { error: "Unable to save enquiry right now. Please try again." },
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
    status?: "New" | "Contacted" | "Qualified" | "Closed";
  };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Missing id or status" }, { status: 400 });
  }
  await updateEnquiryStatus(Number(body.id), body.status);
  return NextResponse.json({ ok: true });
}
