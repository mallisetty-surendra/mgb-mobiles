import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createEnquiry, getEnquiries, updateEnquiryStatus } from "@/lib/db";
import { appendLeadToGoogleSheet } from "@/lib/google-sheets";
import type { Enquiry, EnquiryType } from "@/lib/types";
import { normalizeIndianMobile } from "@/lib/validators";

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
      loanAmount: body.loanAmount ? Number(body.loanAmount) : null,
      tenureMonths: body.tenureMonths ? Number(body.tenureMonths) : null,
      downPayment: body.downPayment ? Number(body.downPayment) : null,
      city: String(body.city || "").trim(),
      message: String(body.message || "").trim(),
    };

    let enquiryId: number | string = Date.now();
    let savedEnquiry: Enquiry | null = null;
    try {
      savedEnquiry = await createEnquiry(enquiryInput);
      enquiryId = savedEnquiry.id;
    } catch (dbErr) {
      console.error("[api/enquiries] SQLite write failed:", dbErr);
    }

    const sheetResult = await appendLeadToGoogleSheet({
      referenceId: `ENQ-${enquiryId}`,
      leadType: `${enquiryInput.enquiryType} Enquiry`,
      fullName: enquiryInput.fullName,
      mobile: enquiryInput.mobile,
      email: enquiryInput.email,
      city: enquiryInput.city,
      vehicleName: enquiryInput.vehicleName,
      offerTitle: enquiryInput.offerTitle,
      loanAmount: enquiryInput.loanAmount,
      tenureMonths: enquiryInput.tenureMonths,
      downPayment: enquiryInput.downPayment,
      message: enquiryInput.message,
    });

    if (!savedEnquiry && !sheetResult.sent) {
      return NextResponse.json(
        { error: "Unable to submit enquiry." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        enquiry: savedEnquiry || {
          id: Number(enquiryId),
          ...enquiryInput,
          status: "New" as const,
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[api/enquiries] POST failed:", err);
    return NextResponse.json(
      { error: "Unable to submit enquiry." },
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
