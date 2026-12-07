# Google Sheets Lead Sync Setup (MGB Mobiles)

Every customer form on the MGB Mobiles website (**Service Booking**, **Finance Application**, **Offer / Vehicle / Callback Enquiry**, and **Contact Us**) automatically sends the lead along with the exact **IST Date & Time (`Asia/Kolkata`)** to your Google Sheet once connected.

## 4-Step Setup (Takes ~2 Minutes)

1. **Create or open a Google Sheet**
   - Go to [sheets.google.com](https://sheets.google.com) and create a sheet (for example: `MGB Mobiles Mahindra Leads`).
   - Optional: Rename the first tab to `Leads`.

2. **Add the Apps Script**
   - In your Google Sheet menu, click **Extensions → Apps Script**.
   - Delete any starter code in `Code.gs` and paste:

```javascript
function doPost(e) {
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
}
```

3. **Deploy as a Web App**
   - Click **Save** (Ctrl+S), then click **Deploy → New deployment**.
   - Click the gear icon next to *Select type* and choose **Web app**.
   - Set **Execute as**: `Me`
   - Set **Who has access**: `Anyone`
   - Click **Deploy**, authorize permissions when prompted, and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

4. **Connect in the Admin Dashboard**
   - Open `/admin` → sign in → click **About & Settings**.
   - Paste the Web App URL into **Google Apps Script Web App URL** and click **Save Settings** (or set `GOOGLE_SHEETS_WEBHOOK_URL` in `.env.local`).
   - Click **Test Sheet Sync** to verify a test row (`TEST-SYNC`) appears in your Google Sheet with exact IST date and time.
