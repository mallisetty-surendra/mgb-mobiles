import { getSiteSettings } from "./db";
export { GOOGLE_APPS_SCRIPT_TEMPLATE } from "./google-sheets-template";

export interface GoogleSheetLeadPayload {
  referenceId: string;
  leadType: string;
  fullName: string;
  mobile: string;
  email?: string;
  city?: string;
  vehicleName?: string;
  categoryOrService?: string;
  preferredShowroom?: string;
  preferredDate?: string;
  preferredTime?: string;
  registrationNumber?: string;
  offerTitle?: string;
  loanAmount?: number | null;
  tenureMonths?: number | null;
  downPayment?: number | null;
  message?: string;
}

export function getISTDateTime(date = new Date()): {
  submittedDate: string;
  submittedTime: string;
  submittedIso: string;
} {
  const dateParts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const day = dateParts.find((p) => p.type === "day")?.value ?? "";
  const month = dateParts.find((p) => p.type === "month")?.value ?? "";
  const year = dateParts.find((p) => p.type === "year")?.value ?? "";
  const submittedDate = `${day}-${month}-${year}`;

  const submittedTime =
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(date) + " IST";

  const time24 = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);

  const submittedIso = `${year}-${month}-${day}T${time24}+05:30`;
  return { submittedDate, submittedTime, submittedIso };
}

export async function resolveGoogleSheetsWebhookUrl(
  overrideUrl?: string
): Promise<string> {
  const fromOverride = overrideUrl?.trim();
  if (fromOverride) return fromOverride;
  const fromSettings = (await getSiteSettings()).googleSheetsWebhookUrl?.trim();
  if (fromSettings) return fromSettings;
  return process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() || "";
}

export async function appendLeadToGoogleSheet(
  lead: GoogleSheetLeadPayload,
  overrideUrl?: string
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const webhookUrl = await resolveGoogleSheetsWebhookUrl(overrideUrl);
  if (!webhookUrl) {
    return { sent: false, skipped: true };
  }

  const { submittedDate, submittedTime, submittedIso } = getISTDateTime();

  const body = {
    submittedDate,
    submittedTime,
    submittedIso,
    referenceId: lead.referenceId,
    leadType: lead.leadType,
    fullName: lead.fullName,
    mobile: lead.mobile,
    email: lead.email || "",
    city: lead.city || "",
    vehicleName: lead.vehicleName || "",
    categoryOrService: lead.categoryOrService || "",
    preferredShowroom: lead.preferredShowroom || "",
    preferredDate: lead.preferredDate || "",
    preferredTime: lead.preferredTime || "",
    registrationNumber: lead.registrationNumber || "",
    offerTitle: lead.offerTitle || "",
    loanAmount: lead.loanAmount ?? "",
    tenureMonths: lead.tenureMonths ?? "",
    downPayment: lead.downPayment ?? "",
    message: lead.message || "",
  };

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("[GoogleSheetsSync] Failed:", res.status, text.slice(0, 200));
      return { sent: false, error: `HTTP ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[GoogleSheetsSync] Error:", msg);
    return { sent: false, error: msg };
  }
}
