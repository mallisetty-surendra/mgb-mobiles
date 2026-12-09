"use client";

import { Fuel, Palette, Plus, Trash2 } from "lucide-react";
import {
  getFuelBadgeClass,
  getFuelStartingVariant,
  normalizeFuelLabel,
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
    fuelTypes?: string[];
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
  if (!Number.isFinite(amount) || amount <= 0) return "Price on Request";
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
  const normalizedSelectedFuels = Array.from(
    new Set(vehicleFuelTypes.map((f) => normalizeFuelLabel(f)).filter(Boolean))
  );

  function buildFuelEntry(
    fuel: string,
    exShowroomPrice: number,
    priceDisplay: string
  ): VehicleVariant {
    return {
      name: `${fuel} Ex-Showroom`,
      fuelType: fuel,
      powertrain: defaultPowertrain,
      transmission: defaultTransmission,
      exShowroomPrice: Math.max(0, Math.round(exShowroomPrice || 0)),
      priceDisplay:
        priceDisplay.trim() || formatInrToDisplay(exShowroomPrice || 0),
      highlights: "",
    };
  }

  function getFuelPriceState(fuel: string): {
    exShowroomPrice: number;
    priceDisplay: string;
  } {
    const matched = getFuelStartingVariant(
      { fuelTypes: normalizedSelectedFuels, variants },
      fuel
    );
    if (!matched) {
      return { exShowroomPrice: 0, priceDisplay: "Price on Request" };
    }
    return {
      exShowroomPrice: matched.exShowroomPrice || 0,
      priceDisplay: matched.priceDisplay || formatInrToDisplay(matched.exShowroomPrice),
    };
  }

  function rebuildVariantsForFuels(
    nextFuels: string[],
    override?: { fuel: string; exShowroomPrice: number; priceDisplay: string }
  ): VehicleVariant[] {
    return nextFuels.map((fuel) => {
      if (override && override.fuel === fuel) {
        return buildFuelEntry(
          fuel,
          override.exShowroomPrice,
          override.priceDisplay
        );
      }
      const existing = getFuelPriceState(fuel);
      return buildFuelEntry(fuel, existing.exShowroomPrice, existing.priceDisplay);
    });
  }

  function toggleFuel(fuel: string) {
    const isEnabled = normalizedSelectedFuels.includes(fuel);
    const nextFuels = isEnabled
      ? normalizedSelectedFuels.filter((f) => f !== fuel)
      : STANDARD_FUEL_TYPES.filter(
          (f) => f === fuel || normalizedSelectedFuels.includes(f)
        );
    onChange({
      fuelTypes: nextFuels,
      variants: rebuildVariantsForFuels(nextFuels),
      colors,
    });
  }

  function updateFuelPrice(
    fuel: string,
    patch: { exShowroomPrice?: number; priceDisplay?: string },
    autoFormat = false
  ) {
    const nextFuels = normalizedSelectedFuels.includes(fuel)
      ? normalizedSelectedFuels
      : [...normalizedSelectedFuels, fuel];
    const current = getFuelPriceState(fuel);
    const nextNum =
      patch.exShowroomPrice !== undefined
        ? Math.max(0, Math.round(patch.exShowroomPrice || 0))
        : current.exShowroomPrice;
    let nextDisplay =
      patch.priceDisplay !== undefined ? patch.priceDisplay : current.priceDisplay;
    if (autoFormat && patch.exShowroomPrice !== undefined) {
      const prevAuto = formatInrToDisplay(current.exShowroomPrice);
      if (
        !current.priceDisplay.trim() ||
        current.priceDisplay === prevAuto ||
        current.priceDisplay === "Price on Request"
      ) {
        nextDisplay = formatInrToDisplay(nextNum);
      }
    }

    onChange({
      fuelTypes: nextFuels,
      variants: rebuildVariantsForFuels(nextFuels, {
        fuel,
        exShowroomPrice: nextNum,
        priceDisplay: nextDisplay,
      }),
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
      onChange({
        fuelTypes: normalizedSelectedFuels,
        variants,
        colors: [...colors, { ...preset }],
      });
      return;
    }
    onChange({
      fuelTypes: normalizedSelectedFuels,
      variants,
      colors: [...colors, { name: "", hex: "#141619" }],
    });
  }

  function updateColor(index: number, patch: Partial<VehicleColor>) {
    const next = colors.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ fuelTypes: normalizedSelectedFuels, variants, colors: next });
  }

  function removeColor(index: number) {
    onChange({
      fuelTypes: normalizedSelectedFuels,
      variants,
      colors: colors.filter((_, idx) => idx !== index),
    });
  }

  return (
    <div className="space-y-5 border-t border-slate-100 pt-4">
      {/* Fuel Type Ex-Showroom Pricing */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div>
          <h4 className="flex items-center gap-1.5 font-heading text-sm font-bold text-[#0B192C]">
            <Fuel className="h-4 w-4 text-[#E31837]" />
            Fuel Options &amp; Ex-Showroom Pricing
          </h4>
          <p className="text-[11px] text-slate-500">
            Enable Petrol, Diesel, CNG, or Electric and set the Ex-Showroom price for each fuel type.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {STANDARD_FUEL_TYPES.map((fuel) => {
            const enabled = normalizedSelectedFuels.includes(fuel);
            const state = getFuelPriceState(fuel);
            return (
              <div
                key={fuel}
                className={`rounded-xl border p-3.5 transition ${
                  enabled
                    ? "border-slate-300 bg-white shadow-2xs"
                    : "border-slate-200 bg-slate-100/60 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#0B192C]">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => toggleFuel(fuel)}
                      className="h-4 w-4 accent-[#E31837]"
                    />
                    <span>{fuel} Ex-Showroom Price</span>
                  </label>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getFuelBadgeClass(fuel)}`}
                  >
                    {enabled ? "Enabled" : "Off"}
                  </span>
                </div>

                {enabled && (
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Price (INR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={state.exShowroomPrice || ""}
                        onChange={(e) =>
                          updateFuelPrice(
                            fuel,
                            { exShowroomPrice: Number(e.target.value) || 0 },
                            true
                          )
                        }
                        placeholder="0 = Price on Request"
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Display Price Text
                      </label>
                      <input
                        value={state.priceDisplay}
                        onChange={(e) =>
                          updateFuelPrice(fuel, { priceDisplay: e.target.value })
                        }
                        placeholder="e.g. ₹13.69 Lakh*"
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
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

                <button
                  type="button"
                  onClick={() => removeColor(idx)}
                  aria-label="Remove colour"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
