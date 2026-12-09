"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { normalizeFuelLabel, STANDARD_FUEL_TYPES } from "@/lib/fuel";
import type {
  Category,
  HeroBanner,
  Offer,
  OfferType,
  Vehicle,
  VehicleLabel,
} from "@/lib/types";
import { todayISODate } from "@/lib/validators";
import { VehiclePhotoManager } from "./VehiclePhotoManager";
import { VehicleVariantsColorsManager } from "./VehicleVariantsColorsManager";

const OFFER_TYPES: OfferType[] = [
  "Year-end Offer",
  "Festival Offer",
  "Cash Benefit",
  "Exchange Benefit",
  "Corporate Benefit",
  "Finance Offer",
  "Limited Stock Offer",
];

const VEHICLE_LABELS: VehicleLabel[] = [
  "New Launch",
  "Popular",
  "Limited Stock",
];

export function AdminBannersPanel({
  banners,
  onReload,
}: {
  banners: HeroBanner[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<HeroBanner> | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const sortedBanners = [...banners].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id - b.id,
  );

  function isUploadedUrlUsedElsewhere(url: string, excludeBannerId?: number) {
    return banners.some(
      (other) => other.id !== excludeBannerId && other.imageUrl === url,
    );
  }

  async function deleteUploadedFileIfUnused(url: string, excludeBannerId?: number) {
    if (
      url.startsWith("/api/uploads/") &&
      !isUploadedUrlUsedElsewhere(url, excludeBannerId)
    ) {
      await fetch(`/api/admin/upload?url=${encodeURIComponent(url)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  }

  function openEditor(next: Partial<HeroBanner>, initialImg = "") {
    setUploadError(null);
    setActionError(null);
    setOriginalImageUrl(initialImg);
    setEditing(next);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  async function cancelEditor() {
    const unsavedUpload = editing?.imageUrl || "";
    if (unsavedUpload && unsavedUpload !== originalImageUrl) {
      await deleteUploadedFileIfUnused(unsavedUpload, editing?.id);
    }
    setUploadError(null);
    setOriginalImageUrl("");
    setEditing(null);
  }

  async function handleBannerUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("files", files[0]);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Failed to upload banner image.");
        return;
      }
      const uploadedUrl = Array.isArray(data.urls) ? data.urls[0] : "";
      if (uploadedUrl) {
        const previousTempUrl = editing?.imageUrl || "";
        if (previousTempUrl && previousTempUrl !== originalImageUrl) {
          await deleteUploadedFileIfUnused(previousTempUrl, editing?.id);
        }
        setEditing((prev) =>
          prev ? { ...prev, imageUrl: uploadedUrl } : prev,
        );
      }
    } catch {
      setUploadError("Network error while uploading banner image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (!editing.imageUrl?.trim()) {
      setUploadError("Please upload a banner image or provide an image URL.");
      return;
    }
    setUploadError(null);
    setActionError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/banners", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setUploadError(data.error || "Failed to save hero banner.");
        return;
      }
      if (
        originalImageUrl &&
        originalImageUrl !== editing.imageUrl &&
        editing.id
      ) {
        await deleteUploadedFileIfUnused(originalImageUrl, editing.id);
      }
      setOriginalImageUrl("");
      setEditing(null);
      await onReload();
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(b: HeroBanner) {
    setBusyId(b.id);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...b, isActive: !b.isActive }),
      });
      if (!res.ok) {
        setActionError("Failed to update banner visibility. Please try again.");
        return;
      }
      await onReload();
    } finally {
      setBusyId(null);
    }
  }

  async function moveBanner(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sortedBanners.length) return;
    const reordered = [...sortedBanners];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    setBusyId(moved.id);
    setActionError(null);
    try {
      const responses = await Promise.all(
        reordered.map((item, idx) => {
          const nextOrder = idx + 1;
          if (item.sortOrder === nextOrder) return Promise.resolve(null);
          return fetch("/api/admin/banners", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...item, sortOrder: nextOrder }),
          });
        }),
      );
      if (responses.some((r) => r && !r.ok)) {
        setActionError("Failed to update banner order. Please reload.");
        return;
      }
      await onReload();
    } finally {
      setBusyId(null);
    }
  }

  async function remove(b: HeroBanner) {
    if (!confirm(`Delete hero banner "${b.vehicleName || b.title}"?`)) return;
    setBusyId(b.id);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/banners?id=${b.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setActionError("Failed to delete hero banner.");
        return;
      }
      await deleteUploadedFileIfUnused(b.imageUrl, b.id);
      if (editing?.id === b.id) {
        setOriginalImageUrl("");
        setEditing(null);
      }
      await onReload();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0B192C]">
            Homepage Hero Banners ({banners.length})
          </h2>
          <p className="text-xs text-slate-500">
            Upload desktop banners (1920 x 829 px recommended), reorder slides, or toggle visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            openEditor(
              {
                title: "Your Journey Begins with MGB Mobiles",
                subtitle: "",
                vehicleName: "",
                badgeText: "",
                imageUrl: "/images/banners/scorpio-n-hero-clean.png",
                primaryCtaLabel: "Explore Vehicles",
                primaryCtaHref: "/vehicles",
                secondaryCtaLabel: "Contact Us",
                secondaryCtaHref: "/contact",
                sortOrder: banners.length + 1,
                isActive: true,
              },
              "",
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31837] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c81430]"
        >
          <Plus className="h-4 w-4" /> Add Banner
        </button>
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {actionError}
        </div>
      )}

      {editing && (
        <form
          ref={formRef}
          onSubmit={save}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-sm font-bold text-[#0B192C]">
              {editing.id ? "Edit Hero Banner" : "Add New Hero Banner"}
            </h3>
            <span className="text-[11px] text-slate-400">
              Recommended: 1920 x 829 px (PNG/JPG/WEBP)
            </span>
          </div>

          {/* Banner Image Upload & Live 16:9 Preview */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleBannerUpload(e.dataTransfer.files);
            }}
            className={`space-y-3 rounded-xl border p-4 transition ${
              dragOver
                ? "border-[#E31837] bg-[#E31837]/5"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#0B192C]">
                Hero Banner Image
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleBannerUpload(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#132946] disabled:opacity-60"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" />
                      Upload Banner Image
                    </>
                  )}
                </button>
              </div>
            </div>

            {editing.imageUrl?.trim() ? (
              <div
                className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-[#0B192C]"
                style={{ aspectRatio: "1920 / 829" }}
              >
                <img
                  src={editing.imageUrl}
                  alt={editing.vehicleName || editing.title || "Hero banner preview"}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-r from-[#0B192C]/80 via-[#0B192C]/35 to-transparent p-4">
                  {editing.badgeText && (
                    <span className="mb-1 inline-block w-fit rounded-full bg-[#E31837] px-2.5 py-0.5 text-[10px] font-bold text-white">
                      {editing.badgeText}
                    </span>
                  )}
                  <p className="text-sm font-bold text-white line-clamp-1">
                    {editing.title || "Banner Headline Preview"}
                  </p>
                  {editing.subtitle && (
                    <p className="text-[11px] text-slate-200 line-clamp-1">
                      {editing.subtitle}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex aspect-video max-h-48 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white text-center text-xs text-slate-500 hover:border-[#E31837]"
              >
                <Upload className="mb-1.5 h-5 w-5 text-slate-400" />
                Drag and drop or click to upload a PNG, JPG, or WEBP banner
              </button>
            )}

            <input
              required
              value={editing.imageUrl || ""}
              onChange={(e) =>
                setEditing({ ...editing, imageUrl: e.target.value })
              }
              placeholder="Image URL (upload above or paste /images/banners/... URL)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            {uploadError && (
              <p className="text-xs font-medium text-red-600">{uploadError}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={editing.vehicleName || ""}
              onChange={(e) =>
                setEditing({ ...editing, vehicleName: e.target.value })
              }
              placeholder="Vehicle / Banner Spotlight Name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.badgeText || ""}
              onChange={(e) =>
                setEditing({ ...editing, badgeText: e.target.value })
              }
              placeholder="Top Badge Text (e.g. New Launch)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={editing.title || ""}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
              placeholder="Headline"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <textarea
              rows={2}
              value={editing.subtitle || ""}
              onChange={(e) =>
                setEditing({ ...editing, subtitle: e.target.value })
              }
              placeholder="Promotional subtitle"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              value={editing.primaryCtaLabel || ""}
              onChange={(e) =>
                setEditing({ ...editing, primaryCtaLabel: e.target.value })
              }
              placeholder="Primary CTA Label (e.g. Explore Vehicles)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.primaryCtaHref || ""}
              onChange={(e) =>
                setEditing({ ...editing, primaryCtaHref: e.target.value })
              }
              placeholder="Primary CTA Link (e.g. /vehicles)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.secondaryCtaLabel || ""}
              onChange={(e) =>
                setEditing({ ...editing, secondaryCtaLabel: e.target.value })
              }
              placeholder="Secondary CTA Label (e.g. Contact Us)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.secondaryCtaHref || ""}
              onChange={(e) =>
                setEditing({ ...editing, secondaryCtaHref: e.target.value })
              }
              placeholder="Secondary CTA Link (e.g. /contact)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={editing.sortOrder ?? 1}
              onChange={(e) =>
                setEditing({ ...editing, sortOrder: Number(e.target.value) })
              }
              placeholder="Sort Order"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={Boolean(editing.isActive)}
                onChange={(e) =>
                  setEditing({ ...editing, isActive: e.target.checked })
                }
              />
              Active Banner (show on homepage slider)
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132946] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Banner"}
            </button>
            <button
              type="button"
              onClick={cancelEditor}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {sortedBanners.map((b, index) => (
          <div
            key={b.id}
            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
          >
            {/* Desktop 1920x829 Banner Preview */}
            <div
              className="relative w-full overflow-hidden bg-[#0B192C]"
              style={{ aspectRatio: "1920 / 829" }}
            >
              <img
                src={b.imageUrl}
                alt={b.vehicleName || b.title}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/55 to-transparent" />
              <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#0B192C]/85 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                  Slide #{index + 1}
                </span>
                <button
                  type="button"
                  disabled={busyId === b.id}
                  onClick={() => toggleActive(b)}
                  title={
                    b.isActive
                      ? "Click to hide banner from homepage"
                      : "Click to show banner on homepage"
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs transition ${
                    b.isActive
                      ? "bg-emerald-500 text-white hover:bg-emerald-600"
                      : "bg-slate-700/90 text-slate-100 hover:bg-slate-800"
                  }`}
                >
                  {b.isActive ? (
                    <>
                      <Eye className="h-3 w-3" /> Active
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Hidden
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Banner Metadata */}
            <div className="flex flex-1 flex-col justify-between p-4">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#E31837]">
                    {b.vehicleName || "Showroom Banner"}
                  </span>
                  {b.badgeText && (
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      {b.badgeText}
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold text-[#0B192C] line-clamp-1">
                  {b.title}
                </div>
                {b.subtitle && (
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {b.subtitle}
                  </p>
                )}
              </div>

              {/* Footer Controls */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={index === 0 || busyId === b.id}
                    onClick={() => moveBanner(index, -1)}
                    title="Move earlier in slider"
                    aria-label="Move banner up"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === sortedBanners.length - 1 || busyId === b.id}
                    onClick={() => moveBanner(index, 1)}
                    title="Move later in slider"
                    aria-label="Move banner down"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <span className="ml-1 text-[11px] font-medium text-slate-400">
                    Order {b.sortOrder}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditor(b, b.imageUrl)}
                    className="rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-[#0B192C] hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busyId === b.id}
                    onClick={() => remove(b)}
                    title="Delete banner"
                    aria-label="Delete banner"
                    className="inline-flex h-7 items-center justify-center rounded-md border border-red-200 px-2.5 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCategoriesPanel({
  categories,
  onReload,
}: {
  categories: Category[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<Category> | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await fetch("/api/admin/categories", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setEditing(null);
    await onReload();
  }

  async function remove(id: number) {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    await onReload();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-bold text-[#0B192C]">
          Vehicle Categories ({categories.length})
        </h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              slug: "",
              tagline: "",
              description: "",
              imageUrl: "/images/banners/xuv700-hero.webp",
              sortOrder: categories.length + 1,
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31837] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Category Name (e.g. SUVs)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.slug || ""}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              placeholder="Slug (auto if blank)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.tagline || ""}
              onChange={(e) =>
                setEditing({ ...editing, tagline: e.target.value })
              }
              placeholder="Tagline"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.imageUrl || ""}
              onChange={(e) =>
                setEditing({ ...editing, imageUrl: e.target.value })
              }
              placeholder="Image URL"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={editing.description || ""}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              placeholder="Category Description"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              type="number"
              value={editing.sortOrder ?? 1}
              onChange={(e) =>
                setEditing({ ...editing, sortOrder: Number(e.target.value) })
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={Boolean(editing.isActive)}
                onChange={(e) =>
                  setEditing({ ...editing, isActive: e.target.checked })
                }
              />
              Active Category
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white"
            >
              Save Category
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

      <div className="grid gap-4 sm:grid-cols-2">
        {categories.map((c) => (
          <div
            key={c.id}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <img
              src={c.imageUrl}
              alt={c.name}
              className="h-20 w-24 rounded-lg object-cover"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-[#0B192C]">
                  {c.name}
                </h3>
                <span className="text-[11px] font-semibold text-slate-500">
                  {c.slug}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                {c.description}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(c)}
                  className="rounded border border-slate-300 px-2.5 py-1 text-[11px] font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(c.id)}
                  className="rounded border border-red-200 px-2 py-1 text-[11px] text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminVehiclesPanel({
  vehicles,
  categories,
  onReload,
}: {
  vehicles: Vehicle[];
  categories: Category[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<Vehicle> | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const formRef = useRef<HTMLFormElement>(null);

  const activeCount = vehicles.filter((v) => v.isActive).length;
  const inactiveCount = vehicles.length - activeCount;
  const filteredVehicles = vehicles.filter((v) => {
    if (statusFilter === "active") return v.isActive;
    if (statusFilter === "inactive") return !v.isActive;
    return true;
  });

  function openEdit(v: Partial<Vehicle>) {
    setSaveError(null);
    setEditing({
      ...v,
      variants: Array.isArray(v.variants) ? v.variants : [],
      colors: Array.isArray(v.colors) ? v.colors : [],
    });
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaveError(null);

    const variants = (editing.variants || []).filter((v) => v.name.trim());
    const colors = (editing.colors || []).filter((c) => c.name.trim());

    setSaving(true);
    try {
      const res = await fetch("/api/admin/vehicles", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editing, variants, colors }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSaveError(data.error || "Failed to save vehicle.");
        return;
      }
      setEditing(null);
      await onReload();
    } catch {
      setSaveError("Network error while saving vehicle. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(v: Vehicle) {
    setBusyId(v.id);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/vehicles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, isActive: !v.isActive }),
      });
      if (!res.ok) {
        setActionError("Failed to update vehicle status. Please try again.");
        return;
      }
      await onReload();
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this vehicle model permanently?")) return;
    setBusyId(id);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/vehicles?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        setActionError("Failed to delete vehicle model.");
        return;
      }
      await onReload();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0B192C]">
            Vehicle Models ({vehicles.length})
          </h2>
          <p className="text-xs text-slate-500">
            Toggle Active or Inactive to show or hide any vehicle across the website.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            openEdit({
              name: "",
              slug: "",
              categorySlug: categories[0]?.slug || "suvs",
              tagline: "",
              startingPrice: 1000000,
              priceDisplay: "₹10.00 Lakh*",
              fuelTypes: ["Diesel"],
              transmissions: ["Manual"],
              seatingCapacity: "5 Seater",
              mileageOrRange: "",
              engineSpec: "",
              powerSpec: "",
              torqueSpec: "",
              safetyNote: "",
              primaryImage: "",
              exteriorImages: [],
              interiorImages: [],
              colors: [{ name: "Everest White", hex: "#F4F5F7" }],
              variants: [],
              safetyFeatures: [],
              interiorFeatures: [],
              techFeatures: [],
              brochureUrl: "",
              labels: [],
              popularityScore: 70,
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31837] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add Vehicle Model
        </button>
      </div>

      {/* Active / Inactive Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === "all"
                ? "bg-[#0B192C] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All ({vehicles.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("active")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === "active"
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            Active ({activeCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("inactive")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === "inactive"
                ? "bg-slate-700 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            Inactive ({inactiveCount})
          </button>
        </div>
        <span className="text-[11px] text-slate-500">
          Showing {filteredVehicles.length} of {vehicles.length} models
        </span>
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {actionError}
        </div>
      )}

      {editing && (
        <form
          ref={formRef}
          onSubmit={save}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <h3 className="font-heading text-base font-bold text-[#0B192C]">
            {editing.id ? `Edit ${editing.name}` : "Add New Vehicle"}
          </h3>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Vehicle Name *
              </label>
              <input
                required
                value={editing.name || ""}
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                URL Slug (auto-generated if blank)
              </label>
              <input
                value={editing.slug || ""}
                onChange={(e) =>
                  setEditing({ ...editing, slug: e.target.value })
                }
                placeholder="e.g. mahindra-bolero-neo"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Category
              </label>
              <select
                value={editing.categorySlug || "suvs"}
                onChange={(e) =>
                  setEditing({ ...editing, categorySlug: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Starting Ex-Showroom (INR)
              </label>
              <input
                type="number"
                required
                value={editing.startingPrice ?? 0}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    startingPrice: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Price Display Text
              </label>
              <input
                required
                value={editing.priceDisplay || ""}
                onChange={(e) =>
                  setEditing({ ...editing, priceDisplay: e.target.value })
                }
                placeholder="₹13.69 Lakh*"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Fuel Types (select or comma separated)
              </label>
              <div className="mb-1.5 flex flex-wrap gap-1.5">
                {STANDARD_FUEL_TYPES.map((fuel) => {
                  const current = (editing.fuelTypes || []).map((f) =>
                    normalizeFuelLabel(f)
                  );
                  const active = current.includes(fuel);
                  return (
                    <button
                      key={fuel}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? current.filter((f) => f !== fuel)
                          : [...current, fuel];
                        setEditing({ ...editing, fuelTypes: next });
                      }}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                        active
                          ? "border-[#E31837] bg-[#E31837] text-white"
                          : "border-slate-300 bg-white text-slate-600 hover:border-[#0B192C]"
                      }`}
                    >
                      {active ? `✓ ${fuel}` : `+ ${fuel}`}
                    </button>
                  );
                })}
              </div>
              <input
                value={(editing.fuelTypes || []).join(", ")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    fuelTypes: e.target.value
                      .split(",")
                      .map((s) => normalizeFuelLabel(s))
                      .filter(Boolean),
                  })
                }
                placeholder="Petrol, Diesel, CNG"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Transmissions (comma separated)
              </label>
              <input
                value={(editing.transmissions || []).join(", ")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    transmissions: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Tagline
              </label>
              <input
                value={editing.tagline || ""}
                onChange={(e) =>
                  setEditing({ ...editing, tagline: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Seating Capacity
              </label>
              <input
                value={editing.seatingCapacity || ""}
                onChange={(e) =>
                  setEditing({ ...editing, seatingCapacity: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Engine Specification
              </label>
              <input
                value={editing.engineSpec || ""}
                onChange={(e) =>
                  setEditing({ ...editing, engineSpec: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Power
              </label>
              <input
                value={editing.powerSpec || ""}
                onChange={(e) =>
                  setEditing({ ...editing, powerSpec: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Torque
              </label>
              <input
                value={editing.torqueSpec || ""}
                onChange={(e) =>
                  setEditing({ ...editing, torqueSpec: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Mileage / Electric Driving Range
              </label>
              <input
                value={editing.mileageOrRange || ""}
                onChange={(e) =>
                  setEditing({ ...editing, mileageOrRange: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Popularity Score (1–100)
              </label>
              <input
                type="number"
                value={editing.popularityScore ?? 50}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    popularityScore: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Brochure URL (Optional — auto-generated if left blank)
              </label>
              <input
                value={editing.brochureUrl || ""}
                onChange={(e) =>
                  setEditing({ ...editing, brochureUrl: e.target.value })
                }
                placeholder="/api/vehicles/..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <VehiclePhotoManager
            primaryImage={editing.primaryImage || ""}
            exteriorImages={editing.exteriorImages || []}
            interiorImages={editing.interiorImages || []}
            onChange={({ primaryImage, exteriorImages, interiorImages }) =>
              setEditing({
                ...editing,
                primaryImage,
                exteriorImages,
                interiorImages,
              })
            }
          />

          {/* Badges / Labels */}
          <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs font-semibold">
            <span>Labels:</span>
            {VEHICLE_LABELS.map((lbl) => {
              const checked = (editing.labels || []).includes(lbl);
              return (
                <label key={lbl} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const current = editing.labels || [];
                      setEditing({
                        ...editing,
                        labels: e.target.checked
                          ? [...current, lbl]
                          : current.filter((x) => x !== lbl),
                      });
                    }}
                  />
                  {lbl}
                </label>
              );
            })}
            <label className="ml-auto flex items-center gap-2 text-[#E31837]">
              <input
                type="checkbox"
                checked={Boolean(editing.isActive)}
                onChange={(e) =>
                  setEditing({ ...editing, isActive: e.target.checked })
                }
              />
              Offered by Dealership (Visible on Site)
            </label>
          </div>

          {/* Feature lists */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Safety Features (1 per line)
              </label>
              <textarea
                rows={4}
                value={(editing.safetyFeatures || []).join("\n")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    safetyFeatures: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-lg border border-slate-300 p-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Interior Features (1 per line)
              </label>
              <textarea
                rows={4}
                value={(editing.interiorFeatures || []).join("\n")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    interiorFeatures: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-lg border border-slate-300 p-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Tech & Infotainment (1 per line)
              </label>
              <textarea
                rows={4}
                value={(editing.techFeatures || []).join("\n")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    techFeatures: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-lg border border-slate-300 p-2 text-xs"
              />
            </div>
          </div>

          <VehicleVariantsColorsManager
            variants={editing.variants || []}
            colors={editing.colors || []}
            vehicleFuelTypes={editing.fuelTypes || []}
            defaultPowertrain={editing.engineSpec || ""}
            defaultTransmission={(editing.transmissions || []).join(" / ")}
            onChange={({ fuelTypes, variants, colors }) =>
              setEditing({
                ...editing,
                ...(fuelTypes ? { fuelTypes } : {}),
                variants,
                colors,
              })
            }
          />

          {saveError && (
            <p className="text-xs font-medium text-red-600">{saveError}</p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#0B192C] px-5 py-2 text-xs font-semibold text-white"
            >
              {saving ? "Saving..." : "Save Vehicle"}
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

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Model</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Ex-Showroom</th>
              <th className="px-4 py-3">Labels</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredVehicles.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-xs text-slate-500"
                >
                  No {statusFilter === "all" ? "" : statusFilter} vehicles found.
                </td>
              </tr>
            ) : (
              filteredVehicles.map((v) => (
              <tr
                key={v.id}
                className={`transition hover:bg-slate-50/70 ${
                  v.isActive ? "" : "bg-slate-50/60 opacity-80"
                }`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={v.primaryImage}
                      alt={v.name}
                      className="h-10 w-16 rounded object-cover"
                    />
                    <div>
                      <div className="font-bold text-[#0B192C]">{v.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {v.fuelTypes.join(" / ")}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{v.categorySlug}</td>
                <td className="px-4 py-3 font-semibold text-[#E31837]">
                  {v.priceDisplay}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {v.labels.map((l) => (
                      <span
                        key={l}
                        className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold"
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={v.isActive}
                    aria-label={
                      v.isActive
                        ? `Disable ${v.name}`
                        : `Enable ${v.name}`
                    }
                    title={
                      v.isActive
                        ? "Active — click to disable on website"
                        : "Inactive — click to enable on website"
                    }
                    disabled={busyId === v.id}
                    onClick={() => toggleActive(v)}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-1 transition hover:border-slate-300 disabled:opacity-50"
                  >
                    <span
                      className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                        v.isActive ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 rounded-full bg-white shadow-xs transition-transform ${
                          v.isActive ? "translate-x-3.5" : "translate-x-0.5"
                        }`}
                      />
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        v.isActive ? "text-emerald-700" : "text-slate-500"
                      }`}
                    >
                      {v.isActive ? "Active" : "Inactive"}
                    </span>
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(v)}
                      className="rounded border border-slate-300 px-2.5 py-1 font-semibold hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyId === v.id}
                      onClick={() => remove(v.id)}
                      className="rounded border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminOffersPanel({
  offers,
  vehicles,
  onReload,
}: {
  offers: Offer[];
  vehicles: Vehicle[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<Offer> | null>(null);
  const today = todayISODate();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await fetch("/api/admin/offers", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setEditing(null);
    await onReload();
  }

  async function remove(id: number) {
    if (!confirm("Delete this offer?")) return;
    await fetch(`/api/admin/offers?id=${id}`, { method: "DELETE" });
    await onReload();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0B192C]">
            Dealership Offers ({offers.length})
          </h2>
          <p className="text-xs text-slate-500">
            Offers past their validity date are automatically hidden from the
            public website.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              offerType: "Year-end Offer",
              vehicleSlug: vehicles[0]?.slug || "",
              vehicleName: vehicles[0]?.name || "",
              imageUrl:
                vehicles[0]?.primaryImage || "/images/vehicles/scorpio-n.png",
              offerAmount: "",
              description: "",
              validUntil: "2027-01-31",
              terms: "*Terms and conditions apply.",
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31837] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add Offer
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={editing.title || ""}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
              placeholder="Offer Title"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={editing.offerType || "Year-end Offer"}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  offerType: e.target.value as OfferType,
                })
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {OFFER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              value={editing.vehicleSlug || ""}
              onChange={(e) => {
                const v = vehicles.find((item) => item.slug === e.target.value);
                setEditing({
                  ...editing,
                  vehicleSlug: e.target.value,
                  vehicleName: v?.name || "",
                  imageUrl: v?.primaryImage || editing.imageUrl || "",
                });
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">All / Multiple Vehicles</option>
              {vehicles.map((v) => (
                <option key={v.slug} value={v.slug}>
                  {v.name}
                </option>
              ))}
            </select>
            <input
              required
              value={editing.offerAmount || ""}
              onChange={(e) =>
                setEditing({ ...editing, offerAmount: e.target.value })
              }
              placeholder="Offer Benefit Highlight (e.g. Up to ₹50,000*)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="date"
              required
              value={editing.validUntil || ""}
              onChange={(e) =>
                setEditing({ ...editing, validUntil: e.target.value })
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editing.imageUrl || ""}
              onChange={(e) =>
                setEditing({ ...editing, imageUrl: e.target.value })
              }
              placeholder="Offer Image URL"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={editing.description || ""}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              placeholder="Offer description"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              value={editing.terms || ""}
              onChange={(e) =>
                setEditing({ ...editing, terms: e.target.value })
              }
              placeholder="*Terms and conditions apply."
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={Boolean(editing.isActive)}
              onChange={(e) =>
                setEditing({ ...editing, isActive: e.target.checked })
              }
            />
            Active Offer
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white"
            >
              Save Offer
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
        {offers.map((o) => {
          const isExpired = o.validUntil < today;
          return (
            <div
              key={o.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#E31837]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#E31837]">
                  {o.offerType}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    isExpired
                      ? "bg-red-100 text-red-700"
                      : o.isActive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isExpired
                    ? "Expired (Auto-Hidden)"
                    : o.isActive
                    ? "Active"
                    : "Inactive"}
                </span>
              </div>
              <h3 className="font-heading text-sm font-bold text-[#0B192C]">
                {o.title}
              </h3>
              <div className="text-xs font-semibold text-[#E31837]">
                {o.offerAmount} • Valid until {o.validUntil}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditing(o)}
                  className="rounded border border-slate-300 px-2.5 py-1 text-[11px] font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(o.id)}
                  className="rounded border border-red-200 px-2 py-1 text-[11px] text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
