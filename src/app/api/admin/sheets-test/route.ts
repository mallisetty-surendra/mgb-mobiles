import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { appendLeadToGoogleSheet } from "@/lib/google-sheets";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { webhookUrl?: string };
  const result = await appendLeadToGoogleSheet(
    {
      referenceId: "TEST-SYNC",
      leadType: "Connection Test",
      fullName: "MGB Mobiles Admin Test",
      mobile: "+91 6303804206",
      city: "Anantapur",
      vehicleName: "Mahindra Scorpio N",
      preferredShowroom: "NH-44 Highway Showroom, Kakkalapalli",
      message: "Sample test row verifying Google Sheets timestamp sync.",
    },
    body.webhookUrl
  );

  if (result.skipped) {
    return NextResponse.json(
      { error: "Please paste a Google Apps Script Web App URL first." },
      { status: 400 }
    );
  }
  if (!result.sent) {
    return NextResponse.json(
      { error: `Sync failed (${result.error || "Unknown error"}). Check Web App deployment permissions ("Anyone").` },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true });
}
