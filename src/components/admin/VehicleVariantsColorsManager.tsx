"use client";

import {
  ArrowDown,
  ArrowUp,
  Copy,
  Palette,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  getFuelBadgeClass,
  getVariantFuelType,
  STANDARD_FUEL_TYPES,
} from "@/lib/fuel";
import type { VehicleColor, VehicleVariant } from "@/lib/types";

interface VehicleVariantsColorsManagerProps {
  variants: VehicleVariant[];
  colors: VehicleColor[];
  vehicleFuelTypes?: string[];
  defaultPowertrain?: string;
  defaultTransmission?: string;
  onChange: (next: {
    variants: VehicleVariant[];
    colors: VehicleColor[];
  }) => void;
}

const MAHINDRA_PRESET_COLORS: VehicleColor[] = [
  { name: "Everest White", hex: "#F2F4F7" },
  { name: "Napoli Black", hex: "#141619" },
  { name: "Stealth Black", hex: "#1E2024" },
  { name: "Deep Forest", hex: "#1B3B2B" },
  { name: "Red Rage", hex: "#A81024" },
  { name: "Tango Red", hex: "#C81D25" },
  { name: "Dazzling Silver", hex: "#A9B0B8" },
  { name: "Galaxy Grey", hex: "#5B626B" },
  { name: "Electric Blue", hex: "#1E4D8C" },
  { name: "Desert Myst", hex: "#B9A88E" },
];

function formatInrToDisplay(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  if (amount >= 100000) {
    const lakhs = (amount / 100000).toFixed(2);
    return `₹${lakhs} Lakh*`;
  }
  return `₹${amount.toLocaleString("en-IN")}*`;
}

function normalizeHexForPicker(hex: string): string {
  const cleaned = (hex || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
    return cleaned.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = cleaned[1];
    const g = cleaned[2];
    const b = cleaned[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return "#0b192c";
}

export function VehicleVariantsColorsManager({
  variants,
  colors,
  vehicleFuelTypes = [],
  defaultPowertrain = "",
  defaultTransmission = "",
  onChange,
}: VehicleVariantsColorsManagerProps) {
  /* ---------------- Variants Helpers ---------------- */
  function addVariant(fuelType?: string) {
    const chosenFuel = fuelType || vehicleFuelTypes[0] || "Diesel";
    const nextVariant: VehicleVariant = {
      name: "",
      fuelType: chosenFuel,
      powertrain: defaultPowertrain,
      transmission: defaultTransmission,
      exShowroomPrice: 0,
      priceDisplay: "",
      highlights: "",
    };
    onChange({ variants: [...variants, nextVariant], colors });
  }

  function duplicateVariant(index: number) {
    const source = variants[index];
    if (!source) return;
    const copy: VehicleVariant = {
      ...source,
      name: source.name ? `${source.name} (Copy)` : "",
    };
    const next = [...variants];
    next.splice(index + 1, 0, copy);
    onChange({ variants: next, colors });
  }

  function updateVariant(
    index: number,
    patch: Partial<VehicleVariant>,
    autoFormatDisplay = false
  ) {
    const next = variants.map((item, idx) => {
      if (idx !== index) return item;
      const updated = { ...item, ...patch };
      if (autoFormatDisplay && typeof patch.exShowroomPrice === "number") {
        const prevAuto = formatInrToDisplay(item.exShowroomPrice);
        if (!item.priceDisplay.trim() || item.priceDisplay === prevAuto) {
          updated.priceDisplay = formatInrToDisplay(patch.exShowroomPrice);
        }
      }
      return updated;
    });
    onChange({ variants: next, colors });
  }

  function moveVariant(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= variants.length) return;
    const next = [...variants];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange({ variants: next, colors });
  }

  function removeVariant(index: number) {
    onChange({
      variants: variants.filter((_, idx) => idx !== index),
      colors,
    });
  }

  /* ---------------- Colors Helpers ---------------- */
  function addColor(preset?: VehicleColor) {
    if (preset) {
      const alreadyExists = colors.some(
        (c) => c.name.trim().toLowerCase() === preset.name.toLowerCase()
      );
      if (alreadyExists) return;
      onChange({ variants, colors: [...colors, { ...preset }] });
      return;
    }
    onChange({
      variants,
      colors: [...colors, { name: "", hex: "#141619" }],
    });
  }

  function updateColor(index: number, patch: Partial<VehicleColor>) {
    const next = colors.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ variants, colors: next });
  }

  function moveColor(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= colors.length) return;
    const next = [...colors];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange({ variants, colors: next });
  }

  function removeColor(index: number) {
    onChange({
      variants,
      colors: colors.filter((_, idx) => idx !== index),
    });
  }

  return (
    <div className="space-y-5 border-t border-slate-100 pt-4">
      {/* Variants & Trims Builder */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="flex items-center gap-1.5 font-heading text-sm font-bold text-[#0B192C]">
              <Sparkles className="h-4 w-4 text-[#E31837]" />
              Variants &amp; Trims ({variants.length})
            </h4>
            <p className="text-[11px] text-slate-500">
              Add trim levels, powertrains, transmissions, and Ex-Showroom pricing.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["Petrol", "Diesel", "CNG", "Electric"] as const).map((fuel) => (
              <button
                key={`add-${fuel}`}
                type="button"
                onClick={() => addVariant(fuel)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B192C] hover:border-[#E31837] hover:text-[#E31837]"
              >
                <Plus className="h-3 w-3" /> {fuel}
              </button>
            ))}
            <button
              type="button"
              onClick={() => addVariant()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#132946]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Variant
            </button>
          </div>
        </div>

        {variants.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-xs text-slate-500">
            No variants added yet. Click <strong>Add Variant</strong> above to add trims like Z2, Z4, or Z8 L.
          </div>
        ) : (
          <div className="space-y-3">
            {variants.map((variant, idx) => {
              const resolvedFuel = getVariantFuelType(variant, vehicleFuelTypes);
              return (
              <div
                key={`variant-${idx}`}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0B192C] px-1.5 text-[10px] font-bold text-white">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-bold text-[#0B192C]">
                      {variant.name.trim() || "New Variant"}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getFuelBadgeClass(resolvedFuel)}`}
                    >
                      {resolvedFuel}
                    </span>
                    {variant.priceDisplay && (
                      <span className="rounded-full bg-[#E31837]/10 px-2 py-0.5 text-[11px] font-semibold text-[#E31837]">
                        {variant.priceDisplay}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveVariant(idx, -1)}
                      title="Move variant up"
                      aria-label="Move variant up"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === variants.length - 1}
                      onClick={() => moveVariant(idx, 1)}
                      title="Move variant down"
                      aria-label="Move variant down"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateVariant(idx)}
                      title="Duplicate variant"
                      className="inline-flex h-7 items-center gap-1 rounded border border-slate-200 px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="h-3 w-3" /> Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => removeVariant(idx)}
                      title="Remove variant"
                      aria-label="Remove variant"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Variant Name *
                    </label>
                    <input
                      required
                      value={variant.name}
                      onChange={(e) =>
                        updateVariant(idx, { name: e.target.value })
                      }
                      placeholder="e.g. Z8 L Diesel"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Fuel Type *
                    </label>
                    <select
                      value={resolvedFuel}
                      onChange={(e) =>
                        updateVariant(idx, { fuelType: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {STANDARD_FUEL_TYPES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Powertrain / Engine
                    </label>
                    <input
                      value={variant.powertrain}
                      onChange={(e) =>
                        updateVariant(idx, { powertrain: e.target.value })
                      }
                      placeholder="e.g. 2.0L Petrol / 2.2L Diesel"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Transmission
                    </label>
                    <input
                      value={variant.transmission}
                      onChange={(e) =>
                        updateVariant(idx, { transmission: e.target.value })
                      }
                      placeholder="e.g. 6-Speed MT / AT"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Ex-Showroom (INR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={variant.exShowroomPrice || ""}
                      onChange={(e) =>
                        updateVariant(
                          idx,
                          { exShowroomPrice: Number(e.target.value) || 0 },
                          true
                        )
                      }
                      placeholder="e.g. 1369000"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Price Display Text
                    </label>
                    <input
                      value={variant.priceDisplay}
                      onChange={(e) =>
                        updateVariant(idx, { priceDisplay: e.target.value })
                      }
                      placeholder="e.g. ₹13.69 Lakh*"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-6">
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Key Highlights
                    </label>
                    <input
                      value={variant.highlights}
                      onChange={(e) =>
                        updateVariant(idx, { highlights: e.target.value })
                      }
                      placeholder="e.g. 6 airbags, Sony 12-speaker audio, electric sunroof, Adrenox"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Colors Builder */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="flex items-center gap-1.5 font-heading text-sm font-bold text-[#0B192C]">
              <Palette className="h-4 w-4 text-[#E31837]" />
              Colour Options ({colors.length})
            </h4>
            <p className="text-[11px] text-slate-500">
              Pick a swatch colour or click a Mahindra preset below to add more exterior colours.
            </p>
          </div>
          <button
            type="button"
            onClick={() => addColor()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31837] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#c81430]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Colour
          </button>
        </div>

        {/* Quick Mahindra Color Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold text-slate-500">
            Quick Add:
          </span>
          {MAHINDRA_PRESET_COLORS.map((preset) => {
            const exists = colors.some(
              (c) => c.name.trim().toLowerCase() === preset.name.toLowerCase()
            );
            return (
              <button
                key={preset.name}
                type="button"
                disabled={exists}
                onClick={() => addColor(preset)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  exists
                    ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
                    : "border-slate-300 bg-white text-[#0B192C] hover:border-[#E31837]"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-slate-300 shrink-0"
                  style={{ backgroundColor: preset.hex }}
                />
                {preset.name}
              </button>
            );
          })}
        </div>

        {colors.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-5 text-center text-xs text-slate-500">
            No colour options added yet. Click <strong>Add Colour</strong> or select a quick preset above.
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {colors.map((color, idx) => (
              <div
                key={`color-${idx}`}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs"
              >
                <label
                  title="Pick colour swatch"
                  className="relative h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-slate-300"
                  style={{ backgroundColor: color.hex || "#0B192C" }}
                >
                  <input
                    type="color"
                    value={normalizeHexForPicker(color.hex)}
                    onChange={(e) =>
                      updateColor(idx, { hex: e.target.value.toUpperCase() })
                    }
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    aria-label={`Color picker for ${color.name || `color ${idx + 1}`}`}
                  />
                </label>

                <div className="min-w-0 flex-1 space-y-1">
                  <input
                    required
                    value={color.name}
                    onChange={(e) => updateColor(idx, { name: e.target.value })}
                    placeholder="Colour name (e.g. Deep Forest)"
                    className="w-full rounded border border-slate-200 px-2 py-1 text-xs font-medium text-[#0B192C]"
                  />
                  <input
                    required
                    value={color.hex}
                    onChange={(e) => updateColor(idx, { hex: e.target.value })}
                    placeholder="#1B3B2B"
                    className="w-full rounded border border-slate-200 px-2 py-0.5 font-mono text-[11px] text-slate-600"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveColor(idx, -1)}
                      title="Move earlier"
                      aria-label="Move colour up"
                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-35"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === colors.length - 1}
                      onClick={() => moveColor(idx, 1)}
                      title="Move later"
                      aria-label="Move colour down"
                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-35"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeColor(idx)}
                    title="Remove colour"
                    aria-label="Remove colour"
                    className="inline-flex h-6 w-full items-center justify-center rounded border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
