"use client";

import { Download } from "lucide-react";
import type { Enquiry, ServiceBooking } from "@/lib/types";
import { formatINR } from "@/lib/validators";

const STATUS_BADGE: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  New: "bg-blue-100 text-blue-800",
  Confirmed: "bg-emerald-100 text-emerald-800",
  Contacted: "bg-indigo-100 text-indigo-800",
  "In Service": "bg-purple-100 text-purple-800",
  Qualified: "bg-emerald-100 text-emerald-800",
  Completed: "bg-slate-200 text-slate-800",
  Closed: "bg-slate-200 text-slate-800",
  Cancelled: "bg-red-100 text-red-700",
};

function formatISTDateTime(iso: string): { date: string; time: string } {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return { date: iso, time: "" };
  const date = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(dt);
  const time =
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(dt) + " IST";
  return { date, time };
}

function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | null)[][]
) {
  const escape = (val: string | number | null) =>
    `"${String(val ?? "").replace(/"/g, '""')}"`;
  const csv = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ].join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminServicePanel({
  bookings,
  onReload,
}: {
  bookings: ServiceBooking[];
  onReload: () => Promise<void>;
}) {
  async function updateStatus(id: number, status: ServiceBooking["status"]) {
    await fetch("/api/service-bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await onReload();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold text-[#0B192C]">
          Service Requests ({bookings.length})
        </h2>
        {bookings.length > 0 && (
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                "mgb-service-requests.csv",
                [
                  "ID",
                  "Recorded Date",
                  "Recorded Time (IST)",
                  "Customer Name",
                  "Mobile",
                  "Vehicle Model",
                  "Registration No",
                  "Service Type",
                  "Preferred Centre",
                  "Preferred Date",
                  "Comments",
                  "Status",
                ],
                bookings.map((b) => {
                  const { date, time } = formatISTDateTime(b.createdAt);
                  return [
                    b.id,
                    date,
                    time,
                    b.customerName,
                    b.mobile,
                    b.vehicleModel,
                    b.registrationNumber,
                    b.serviceType,
                    b.preferredCentre,
                    b.preferredDate,
                    b.comments,
                    b.status,
                  ];
                })
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B192C] hover:border-[#0B192C]"
          >
            <Download className="h-3.5 w-3.5 text-[#E31837]" />
            Export CSV
          </button>
        )}
      </div>

      {bookings.length === 0 ? (
        <EmptyCard message="No service bookings yet." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Recorded Date &amp; Time</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Vehicle &amp; Reg No.</th>
                <th className="px-4 py-3">Service Type &amp; Centre</th>
                <th className="px-4 py-3">Preferred Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => {
                const { date, time } = formatISTDateTime(b.createdAt);
                return (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-[#0B192C]">{date}</div>
                      <div className="text-[11px] text-slate-500">{time}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0B192C]">
                        #{b.id} {b.customerName}
                      </div>
                      <div className="text-slate-500">{b.mobile}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0B192C]">
                        {b.vehicleModel}
                      </div>
                      <div className="text-slate-500">{b.registrationNumber}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div className="font-medium text-[#0B192C]">
                        {b.serviceType}
                      </div>
                      <div>{b.preferredCentre}</div>
                      {b.comments && (
                        <div className="mt-0.5 text-[11px] italic text-slate-500">
                          “{b.comments}”
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#0B192C]">
                      {b.preferredDate}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 font-semibold ${
                          STATUS_BADGE[b.status] || "bg-slate-100"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          updateStatus(
                            b.id,
                            e.target.value as ServiceBooking["status"]
                          )
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="In Service">In Service</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminEnquiriesPanel({
  enquiries,
  onReload,
}: {
  enquiries: Enquiry[];
  onReload: () => Promise<void>;
}) {
  async function updateStatus(id: number, status: Enquiry["status"]) {
    await fetch("/api/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await onReload();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold text-[#0B192C]">
          Sales, Offer, Callback &amp; Finance Enquiries ({enquiries.length})
        </h2>
        {enquiries.length > 0 && (
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                "mgb-leads-enquiries.csv",
                [
                  "ID",
                  "Recorded Date",
                  "Recorded Time (IST)",
                  "Type",
                  "Full Name",
                  "Mobile",
                  "Email",
                  "City",
                  "Vehicle",
                  "Offer",
                  "Loan Amount",
                  "Tenure (Months)",
                  "Down Payment",
                  "Message",
                  "Status",
                ],
                enquiries.map((e) => {
                  const { date, time } = formatISTDateTime(e.createdAt);
                  return [
                    e.id,
                    date,
                    time,
                    e.enquiryType,
                    e.fullName,
                    e.mobile,
                    e.email,
                    e.city,
                    e.vehicleName,
                    e.offerTitle,
                    e.loanAmount,
                    e.tenureMonths,
                    e.downPayment,
                    e.message,
                    e.status,
                  ];
                })
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B192C] hover:border-[#0B192C]"
          >
            <Download className="h-3.5 w-3.5 text-[#E31837]" />
            Export CSV
          </button>
        )}
      </div>

      {enquiries.length === 0 ? (
        <EmptyCard message="No enquiries received yet." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[960px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Recorded Date &amp; Time</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Lead Contact</th>
                <th className="px-4 py-3">Vehicle / Offer</th>
                <th className="px-4 py-3">Details / Loan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enquiries.map((e) => {
                const { date, time } = formatISTDateTime(e.createdAt);
                return (
                  <tr key={e.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-[#0B192C]">{date}</div>
                      <div className="text-[11px] text-slate-500">{time}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-[#0B192C]/10 px-2 py-0.5 font-semibold text-[#0B192C]">
                        {e.enquiryType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0B192C]">
                        {e.fullName}
                      </div>
                      <div className="text-slate-500">
                        {e.mobile} {e.city ? `• ${e.city}` : ""}
                      </div>
                      {e.email && (
                        <div className="text-[11px] text-slate-400">
                          {e.email}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#0B192C]">
                        {e.vehicleName || "General"}
                      </div>
                      {e.offerTitle && (
                        <div className="text-[#E31837]">{e.offerTitle}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs">
                      {e.loanAmount ? (
                        <div className="font-semibold text-[#0B192C]">
                          Loan: {formatINR(e.loanAmount)} ({e.tenureMonths}m)
                        </div>
                      ) : null}
                      <div className="line-clamp-2">{e.message || "—"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 font-semibold ${
                          STATUS_BADGE[e.status] || "bg-slate-100"
                        }`}
                      >
                        {e.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={e.status}
                        onChange={(ev) =>
                          updateStatus(
                            e.id,
                            ev.target.value as Enquiry["status"]
                          )
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Qualified">Qualified</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EmptyCard({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}
