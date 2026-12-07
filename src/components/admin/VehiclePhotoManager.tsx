"use client";

import { ImagePlus, Loader2, Plus, Star, Trash2, Upload } from "lucide-react";
import { useState } from "react";

interface VehiclePhotoManagerProps {
  primaryImage: string;
  exteriorImages: string[];
  interiorImages: string[];
  onChange: (next: {
    primaryImage: string;
    exteriorImages: string[];
    interiorImages: string[];
  }) => void;
}

export function VehiclePhotoManager({
  primaryImage,
  exteriorImages,
  interiorImages,
  onChange,
}: VehiclePhotoManagerProps) {
  const [uploadingTarget, setUploadingTarget] = useState<
    "primary" | "exterior" | "interior" | null
  >(null);
  const [uploadError, setUploadError] = useState("");
  const [extUrlInput, setExtUrlInput] = useState("");
  const [intUrlInput, setIntUrlInput] = useState("");

  async function uploadFiles(
    files: FileList | null,
    target: "primary" | "exterior" | "interior"
  ) {
    if (!files || files.length === 0) return;
    setUploadError("");
    setUploadingTarget(target);
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append("files", file));

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { urls?: string[]; error?: string };
      if (!res.ok || !json.urls?.length) {
        setUploadError(json.error || "Upload failed.");
        return;
      }

      if (target === "primary") {
        const nextPrimary = json.urls[0];
        const nextExt = exteriorImages.includes(nextPrimary)
          ? exteriorImages
          : [nextPrimary, ...exteriorImages];
        onChange({
          primaryImage: nextPrimary,
          exteriorImages: nextExt,
          interiorImages,
        });
      } else if (target === "exterior") {
        const merged = Array.from(new Set([...exteriorImages, ...json.urls]));
        onChange({
          primaryImage: primaryImage || json.urls[0],
          exteriorImages: merged,
          interiorImages,
        });
      } else {
        const merged = Array.from(new Set([...interiorImages, ...json.urls]));
        onChange({
          primaryImage,
          exteriorImages,
          interiorImages: merged,
        });
      }
    } catch {
      setUploadError("Network error while uploading image(s).");
    } finally {
      setUploadingTarget(null);
    }
  }

  async function removePhoto(url: string, gallery: "exterior" | "interior") {
    const nextExt =
      gallery === "exterior"
        ? exteriorImages.filter((item) => item !== url)
        : exteriorImages;
    const nextInt =
      gallery === "interior"
        ? interiorImages.filter((item) => item !== url)
        : interiorImages;

    let nextPrimary = primaryImage;
    if (gallery === "exterior" && primaryImage === url) {
      nextPrimary = nextExt[0] || "";
    }

    onChange({
      primaryImage: nextPrimary,
      exteriorImages: nextExt,
      interiorImages: nextInt,
    });

    if (url.startsWith("/api/uploads/")) {
      await fetch(`/api/admin/upload?url=${encodeURIComponent(url)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  }

  function addByUrl(gallery: "exterior" | "interior") {
    const raw = (gallery === "exterior" ? extUrlInput : intUrlInput).trim();
    if (!raw) return;
    if (gallery === "exterior") {
      const merged = Array.from(new Set([...exteriorImages, raw]));
      onChange({
        primaryImage: primaryImage || raw,
        exteriorImages: merged,
        interiorImages,
      });
      setExtUrlInput("");
    } else {
      const merged = Array.from(new Set([...interiorImages, raw]));
      onChange({
        primaryImage,
        exteriorImages,
        interiorImages: merged,
      });
      setIntUrlInput("");
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-heading text-sm font-bold text-[#0B192C]">
            Vehicle Photos &amp; Gallery Manager
          </h4>
          <p className="text-[11px] text-slate-500">
            Upload PNG, JPG, or WEBP photos directly from your computer or manage
            existing exterior and interior gallery images.
          </p>
        </div>
      </div>

      {uploadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {uploadError}
        </div>
      )}

      {/* Primary Photo Section */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center">
              {primaryImage ? (
                <img
                  src={primaryImage}
                  alt="Primary vehicle preview"
                  className="h-full w-full object-contain p-1.5"
                />
              ) : (
                <ImagePlus className="h-6 w-6 text-slate-400" />
              )}
            </div>
            <div>
              <div className="text-xs font-bold text-[#0B192C]">
                Primary Display Photo
              </div>
              <p className="text-[11px] text-slate-500">
                Shown on vehicle listing cards and main vehicle banner.
              </p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B192C] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#E31837]">
                {uploadingTarget === "primary" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {uploadingTarget === "primary"
                  ? "Uploading..."
                  : "Upload Primary Photo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    void uploadFiles(e.target.files, "primary");
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          </div>

          <div className="w-full sm:w-72">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Primary Image Path / URL
            </label>
            <input
              value={primaryImage}
              onChange={(e) =>
                onChange({
                  primaryImage: e.target.value,
                  exteriorImages,
                  interiorImages,
                })
              }
              placeholder="/images/vehicles/..."
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Exterior Gallery */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#0B192C]">
              Exterior Photos ({exteriorImages.length})
            </div>
            <p className="text-[11px] text-slate-500">
              Add multiple exterior photos, set any as Primary, or remove unwanted
              photos.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E31837] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#C0122D]">
            {uploadingTarget === "exterior" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {uploadingTarget === "exterior"
              ? "Uploading..."
              : "Upload Exterior Photos"}
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                void uploadFiles(e.target.files, "exterior");
                e.target.value = "";
              }}
            />
          </label>
        </div>

        {exteriorImages.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {exteriorImages.map((imgUrl, idx) => {
              const isPrimary = imgUrl === primaryImage;
              return (
                <div
                  key={`${imgUrl}-${idx}`}
                  className={`group relative overflow-hidden rounded-xl border bg-slate-50 ${
                    isPrimary
                      ? "border-[#E31837] ring-2 ring-[#E31837]/20"
                      : "border-slate-200"
                  }`}
                >
                  <div className="aspect-[16/10] w-full bg-white">
                    <img
                      src={imgUrl}
                      alt={`Exterior ${idx + 1}`}
                      className="h-full w-full object-contain p-1.5"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 border-t border-slate-200 bg-white px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          primaryImage: imgUrl,
                          exteriorImages,
                          interiorImages,
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        isPrimary
                          ? "bg-[#E31837]/10 text-[#E31837]"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <Star
                        className={`h-3 w-3 ${
                          isPrimary ? "fill-[#E31837] text-[#E31837]" : ""
                        }`}
                      />
                      {isPrimary ? "Primary" : "Set Primary"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void removePhoto(imgUrl, "exterior")}
                      title="Remove photo"
                      className="rounded p-1 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={extUrlInput}
            onChange={(e) => setExtUrlInput(e.target.value)}
            placeholder="Or paste exterior image URL (/images/vehicles/... or https://...)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => addByUrl("exterior")}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B192C] hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" /> Add URL
          </button>
        </div>
      </div>

      {/* Interior Gallery */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#0B192C]">
              Interior Photos ({interiorImages.length})
            </div>
            <p className="text-[11px] text-slate-500">
              Upload cabin, dashboard, seating, and sunroof photos or remove old
              ones.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B192C] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#E31837]">
            {uploadingTarget === "interior" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {uploadingTarget === "interior"
              ? "Uploading..."
              : "Upload Interior Photos"}
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                void uploadFiles(e.target.files, "interior");
                e.target.value = "";
              }}
            />
          </label>
        </div>

        {interiorImages.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {interiorImages.map((imgUrl, idx) => (
              <div
                key={`${imgUrl}-${idx}`}
                className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
              >
                <div className="aspect-[16/10] w-full bg-white">
                  <img
                    src={imgUrl}
                    alt={`Interior ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 bg-white px-2 py-1.5">
                  <span className="truncate text-[10px] text-slate-500">
                    Interior {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => void removePhoto(imgUrl, "interior")}
                    title="Remove photo"
                    className="rounded p-1 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={intUrlInput}
            onChange={(e) => setIntUrlInput(e.target.value)}
            placeholder="Or paste interior image URL (/images/vehicles/... or https://...)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => addByUrl("interior")}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B192C] hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" /> Add URL
          </button>
        </div>
      </div>
    </div>
  );
}
