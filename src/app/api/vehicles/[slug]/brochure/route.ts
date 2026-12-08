import { NextResponse } from "next/server";
import { getSiteSettings, getVehicleBySlug } from "@/lib/db";
import { getVariantFuelType } from "@/lib/fuel";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) {
    return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  }
  const settings = await getSiteSettings();
  const variantsRows = vehicle.variants
    .map(
      (v) =>
        `<tr><td><strong>${escapeHtml(v.name)}</strong></td><td>${escapeHtml(getVariantFuelType(v, vehicle.fuelTypes))}</td><td>${escapeHtml(v.powertrain)}</td><td>${escapeHtml(v.transmission)}</td><td>${escapeHtml(v.priceDisplay)}</td><td>${escapeHtml(v.highlights)}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(vehicle.name)} - Brochure & Specifications | MGB Mobiles Anantapur</title>
<style>
  body { font-family: Inter, Arial, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #fff; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #E31837; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { font-size: 20px; font-weight: 700; color: #0B192C; }
  .sub { font-size: 13px; color: #64748b; }
  h1 { margin: 0 0 6px; font-size: 28px; color: #0B192C; }
  .price { font-size: 18px; font-weight: 700; color: #E31837; margin-bottom: 20px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 24px; }
  .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600; }
  .val { font-size: 14px; font-weight: 600; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; margin-bottom: 24px; }
  th, td { border: 1px solid #e2e8f0; padding: 10px; text-align: left; font-size: 13px; }
  th { background: #0B192C; color: #fff; }
  ul { margin: 8px 0 20px; padding-left: 20px; font-size: 13px; }
  .footer { border-top: 1px solid #e2e8f0; padding-top: 14px; font-size: 12px; color: #475569; }
  @media print { .no-print { display: none; } }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">MGB Mobiles — Authorized Mahindra Dealer</div>
      <div class="sub">NH-44 Bangalore Road, Kakkalapalli, Anantapur, AP • ${escapeHtml(settings.primaryPhone)}</div>
    </div>
    <button class="no-print" onclick="window.print()" style="background:#E31837;color:#fff;border:none;padding:10px 16px;border-radius:6px;cursor:pointer;font-weight:600;">Print / Save PDF</button>
  </div>
  <h1>${escapeHtml(vehicle.name)}</h1>
  <div class="sub">${escapeHtml(vehicle.tagline)}</div>
  <div class="price">Starting Ex-Showroom: ${escapeHtml(vehicle.priceDisplay)}</div>

  <div class="grid">
    <div class="card"><div class="label">Engine / Platform</div><div class="val">${escapeHtml(vehicle.engineSpec)}</div></div>
    <div class="card"><div class="label">Power / Torque</div><div class="val">${escapeHtml(vehicle.powerSpec)} • ${escapeHtml(vehicle.torqueSpec)}</div></div>
    <div class="card"><div class="label">Fuel & Transmission</div><div class="val">${escapeHtml(vehicle.fuelTypes.join(" / "))} • ${escapeHtml(vehicle.transmissions.join(" / "))}</div></div>
    <div class="card"><div class="label">Seating & Range/Mileage</div><div class="val">${escapeHtml(vehicle.seatingCapacity)} • ${escapeHtml(vehicle.mileageOrRange)}</div></div>
  </div>

  <h3>Available Variants</h3>
  <table>
    <thead><tr><th>Variant</th><th>Fuel</th><th>Powertrain</th><th>Transmission</th><th>Ex-Showroom</th><th>Key Highlights</th></tr></thead>
    <tbody>${variantsRows}</tbody>
  </table>

  <h3>Safety Features</h3>
  <ul>${vehicle.safetyFeatures.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>

  <h3>Interior & Technology</h3>
  <ul>${[...vehicle.interiorFeatures, ...vehicle.techFeatures].map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>

  <div class="footer">
    <p>*Ex-showroom prices and specifications are indicative and subject to change without prior notice. Please contact MGB Mobiles Anantapur at ${escapeHtml(settings.primaryPhone)} for final on-road quotation and variant availability.</p>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `inline; filename="${slug}-mgb-mobiles-brochure.html"`,
    },
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
