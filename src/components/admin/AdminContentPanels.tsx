"use client";

import { Check, Copy, FileSpreadsheet, Plus, Save, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { GOOGLE_APPS_SCRIPT_TEMPLATE } from "@/lib/google-sheets-template";
import type { DealershipLocation, SiteSettings, Testimonial } from "@/lib/types";

export function AdminLocationsPanel({
  locations,
  onReload,
}: {
  locations: DealershipLocation[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<DealershipLocation> | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const method = editing.id ? "PUT" : "POST";
      await fetch("/api/admin/locations", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      setEditing(null);
      await onReload();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this location?")) return;
    await fetch(`/api/admin/locations?id=${id}`, { method: "DELETE" });
    await onReload();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-bold text-[#0B192C]">
          Showrooms & Service Locations ({locations.length})
        </h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              type: "Showroom & Service",
              address: "",
              city: "Anantapur, Andhra Pradesh",
              pincode: "515002",
              phone: "+91 6303804206",
              whatsapp: "916303804206",
              businessHours: "Mon – Sun: 9:30 AM – 6:30 PM",
              mapEmbedUrl: "",
              directionsUrl: "",
              isPrimary: false,
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31837] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add Location
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <h3 className="font-heading text-base font-bold text-[#0B192C]">
            {editing.id ? "Edit Location" : "New Location"}
          </h3>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <input
              required
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Location Name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={editing.type || "Showroom & Service"}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  type: e.target.value as DealershipLocation["type"],
                })
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Showroom & Service">Showroom & Service</option>
              <option value="Sales Showroom">Sales Showroom</option>
              <option value="Service Centre">Service Centre</option>
            </select>
            <input
              required
              value={editing.address || ""}
              onChange={(e) =>
                setEditing({ ...editing, address: e.target.value })
              }
              placeholder="Street / Highway Address"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              required
              value={editing.city || ""}
              onChange={(e) => setEditing({ ...editing, city: e.target.value })}
              placeholder="City, State"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={editing.pincode || ""}
              onChange={(e) =>
                setEditing({ ...editing, pincode: e.target.value })
              }
              placeholder="Pincode"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={editing.phone || ""}
              onChange={(e) =>
                setEditing({ ...editing, phone: e.target.value })
              }
              placeholder="Phone"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={editing.whatsapp || ""}
              onChange={(e) =>
                setEditing({ ...editing, whatsapp: e.target.value })
              }
              placeholder="WhatsApp digits (e.g. 916303804206)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={editing.businessHours || ""}
              onChange={(e) =>
                setEditing({ ...editing, businessHours: e.target.value })
              }
              placeholder="Business Hours"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              value={editing.mapEmbedUrl || ""}
              onChange={(e) =>
                setEditing({ ...editing, mapEmbedUrl: e.target.value })
              }
              placeholder="Google Maps Embed URL"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.directionsUrl || ""}
              onChange={(e) =>
                setEditing({ ...editing, directionsUrl: e.target.value })
              }
              placeholder="Google Maps Directions URL"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-6 text-xs font-semibold">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(editing.isPrimary)}
                onChange={(e) =>
                  setEditing({ ...editing, isPrimary: e.target.checked })
                }
              />
              Primary Hub
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(editing.isActive)}
                onChange={(e) =>
                  setEditing({ ...editing, isActive: e.target.checked })
                }
              />
              Active on Website
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white"
            >
              {saving ? "Saving..." : "Save Location"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {locations.map((loc) => (
          <div
            key={loc.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {loc.type}
                </span>
                <h3 className="mt-1.5 font-heading text-base font-bold text-[#0B192C]">
                  {loc.name}
                </h3>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditing(loc)}
                  className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(loc.id)}
                  className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-600">
              {loc.address}, {loc.city} – {loc.pincode}
            </p>
            <p className="text-xs font-medium text-[#0B192C]">
              {loc.phone} • {loc.businessHours}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminTestimonialsPanel({
  testimonials,
  onReload,
}: {
  testimonials: Testimonial[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<Testimonial> | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await fetch("/api/testimonials", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setEditing(null);
    await onReload();
  }

  async function toggleApprove(t: Testimonial) {
    await fetch("/api/testimonials", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...t, isApproved: !t.isApproved }),
    });
    await onReload();
  }

  async function remove(id: number) {
    if (!confirm("Delete this review?")) return;
    await fetch(`/api/testimonials?id=${id}`, { method: "DELETE" });
    await onReload();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-bold text-[#0B192C]">
          Customer Testimonials ({testimonials.length})
        </h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              customerName: "",
              location: "Anantapur",
              vehiclePurchased: "Mahindra Scorpio N",
              review: "",
              rating: 5,
              isApproved: true,
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31837] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add Review
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              value={editing.customerName || ""}
              onChange={(e) =>
                setEditing({ ...editing, customerName: e.target.value })
              }
              placeholder="Customer Name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.location || ""}
              onChange={(e) =>
                setEditing({ ...editing, location: e.target.value })
              }
              placeholder="Location"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.vehiclePurchased || ""}
              onChange={(e) =>
                setEditing({ ...editing, vehiclePurchased: e.target.value })
              }
              placeholder="Vehicle Purchased"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            required
            rows={3}
            value={editing.review || ""}
            onChange={(e) => setEditing({ ...editing, review: e.target.value })}
            placeholder="Genuine customer review"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <label className="flex items-center gap-2">
              Rating:
              <select
                value={editing.rating || 5}
                onChange={(e) =>
                  setEditing({ ...editing, rating: Number(e.target.value) })
                }
                className="rounded border border-slate-300 px-2 py-1"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={Boolean(editing.isApproved)}
                onChange={(e) =>
                  setEditing({ ...editing, isApproved: e.target.checked })
                }
              />
              Approved
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={Boolean(editing.isActive)}
                onChange={(e) =>
                  setEditing({ ...editing, isActive: e.target.checked })
                }
              />
              Active
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white"
            >
              Save Review
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  t.isApproved
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {t.isApproved ? "Approved" : "Pending Approval"}
              </span>
            </div>
            <p className="text-xs text-slate-700">“{t.review}”</p>
            <div className="text-xs font-bold text-[#0B192C]">
              {t.customerName} • {t.location} ({t.vehiclePurchased})
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => toggleApprove(t)}
                className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold"
              >
                {t.isApproved ? "Unapprove" : "Approve"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(t)}
                className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => remove(t.id)}
                className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPanel({
  settings,
  onReload,
}: {
  settings: SiteSettings;
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [testingSheet, setTestingSheet] = useState(false);
  const [sheetStatus, setSheetStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  async function handleTestSheet() {
    setTestingSheet(true);
    setSheetStatus(null);
    try {
      const res = await fetch("/api/admin/sheets-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webhookUrl: form.googleSheetsWebhookUrl || "" }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setSheetStatus({ ok: false, text: json.error || "Test failed." });
      } else {
        setSheetStatus({
          ok: true,
          text: "Test row sent! Check your Google Sheet for the TEST-SYNC row with IST Date & Time.",
        });
      }
    } catch {
      setSheetStatus({ ok: false, text: "Network error testing webhook." });
    } finally {
      setTestingSheet(false);
    }
  }

  async function handleCopyScript() {
    await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSavedMsg("Dealership settings updated.");
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-bold text-[#0B192C]">
          Dealership Info, About Us & Achievements
        </h2>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31837] px-4 py-2 text-xs font-semibold text-white"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {savedMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
          {savedMsg}
        </div>
      )}

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Dealership Name
          </label>
          <input
            value={form.dealershipName}
            onChange={(e) =>
              setForm({ ...form, dealershipName: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Primary Phone
          </label>
          <input
            value={form.primaryPhone}
            onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            WhatsApp Number (digits only)
          </label>
          <input
            value={form.whatsappNumber}
            onChange={(e) =>
              setForm({ ...form, whatsappNumber: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Email Address
          </label>
          <input
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Business Hours
          </label>
          <input
            value={form.businessHours}
            onChange={(e) =>
              setForm({ ...form, businessHours: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Company Introduction
          </label>
          <textarea
            rows={3}
            value={form.aboutIntro}
            onChange={(e) => setForm({ ...form, aboutIntro: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Our Vision
          </label>
          <textarea
            rows={3}
            value={form.vision}
            onChange={(e) => setForm({ ...form, vision: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Our Mission
          </label>
          <textarea
            rows={3}
            value={form.mission}
            onChange={(e) => setForm({ ...form, mission: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Commitment to Customers
          </label>
          <textarea
            rows={2}
            value={form.commitment}
            onChange={(e) => setForm({ ...form, commitment: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Dealership Facilities (one per line)
          </label>
          <textarea
            rows={4}
            value={form.facilities.join("\n")}
            onChange={(e) =>
              setForm({
                ...form,
                facilities: e.target.value
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Google Sheets Real-Time Lead Sync */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-[#0B192C]">
                Google Sheets Lead Sync (IST Date & Time)
              </h3>
              <p className="text-xs text-slate-500">
                Automatically appends every Service, Finance, Offer, Callback, Vehicle, and Contact form submission to your Google Sheet.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleTestSheet}
            disabled={testingSheet}
            className="rounded-lg border border-[#0B192C] px-3.5 py-2 text-xs font-semibold text-[#0B192C] hover:bg-[#0B192C] hover:text-white disabled:opacity-50"
          >
            {testingSheet ? "Sending Test..." : "Test Sheet Sync"}
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Google Apps Script Web App URL
          </label>
          <input
            type="url"
            value={form.googleSheetsWebhookUrl || ""}
            onChange={(e) =>
              setForm({ ...form, googleSheetsWebhookUrl: e.target.value })
            }
            placeholder="https://script.google.com/macros/s/.../exec"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {sheetStatus && (
          <div
            className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
              sheetStatus.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {sheetStatus.text}
          </div>
        )}

        <details className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <summary className="cursor-pointer font-semibold text-[#0B192C]">
            Setup Steps & Google Apps Script Code (2-Minute Setup)
          </summary>
          <ol className="mt-3 list-decimal space-y-1.5 pl-4">
            <li>Open your Google Sheet → click <strong>Extensions → Apps Script</strong>.</li>
            <li>Paste the script below, save it, and click <strong>Deploy → New deployment</strong>.</li>
            <li>Select type <strong>Web app</strong>, set <em>Execute as: Me</em> and <em>Who has access: Anyone</em>, then authorize &amp; copy the Web App URL.</li>
            <li>Paste that URL above, click <strong>Save Settings</strong>, and click <strong>Test Sheet Sync</strong>.</li>
          </ol>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={handleCopyScript}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0B192C]"
            >
              {copiedScript ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedScript ? "Copied!" : "Copy Apps Script"}
            </button>
          </div>
          <pre className="mt-2 max-h-56 overflow-auto rounded-lg bg-[#0B192C] p-3 text-[11px] text-slate-100">
            {GOOGLE_APPS_SCRIPT_TEMPLATE}
          </pre>
        </details>
      </div>

      {/* Editable Achievements */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-sm font-bold text-[#0B192C]">
            Dealership Highlights / Achievements
          </h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                achievements: [
                  ...form.achievements,
                  { label: "New Highlight", value: "", note: "" },
                ],
              })
            }
            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold"
          >
            + Add Item
          </button>
        </div>
        {form.achievements.map((a, idx) => (
          <div key={idx} className="grid gap-2 sm:grid-cols-3">
            <input
              value={a.label}
              onChange={(e) => {
                const next = [...form.achievements];
                next[idx] = { ...a, label: e.target.value };
                setForm({ ...form, achievements: next });
              }}
              placeholder="Label"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <input
              value={a.value}
              onChange={(e) => {
                const next = [...form.achievements];
                next[idx] = { ...a, value: e.target.value };
                setForm({ ...form, achievements: next });
              }}
              placeholder="Headline Value"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <div className="flex gap-1.5">
              <input
                value={a.note}
                onChange={(e) => {
                  const next = [...form.achievements];
                  next[idx] = { ...a, note: e.target.value };
                  setForm({ ...form, achievements: next });
                }}
                placeholder="Note"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    achievements: form.achievements.filter((_, i) => i !== idx),
                  })
                }
                className="rounded border border-red-200 px-2 text-red-600"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </form>
  );
}
