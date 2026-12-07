export const GOOGLE_APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Leads")
    || SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Submitted Date",
      "Submitted Time (IST)",
      "ISO Timestamp",
      "Reference ID",
      "Lead Type",
      "Full Name",
      "Mobile",
      "Email",
      "City",
      "Vehicle Model",
      "Category / Service Type",
      "Preferred Showroom / Centre",
      "Preferred Date",
      "Preferred Time",
      "Registration No.",
      "Offer Title",
      "Loan Amount",
      "Tenure (Months)",
      "Down Payment",
      "Message / Comments"
    ]);
    sheet.getRange(1, 1, 1, 20).setFontWeight("bold");
  }

  var data = JSON.parse(e.postData.contents || "{}");
  sheet.appendRow([
    data.submittedDate || "",
    data.submittedTime || "",
    data.submittedIso || "",
    data.referenceId || "",
    data.leadType || "",
    data.fullName || "",
    data.mobile || "",
    data.email || "",
    data.city || "",
    data.vehicleName || "",
    data.categoryOrService || "",
    data.preferredShowroom || "",
    data.preferredDate || "",
    data.preferredTime || "",
    data.registrationNumber || "",
    data.offerTitle || "",
    data.loanAmount || "",
    data.tenureMonths || "",
    data.downPayment || "",
    data.message || ""
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;
