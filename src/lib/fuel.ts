import type { Vehicle, VehicleVariant } from "./types";

export const STANDARD_FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric"] as const;

export function normalizeFuelLabel(value: string): string {
  const cleaned = value.trim();
  const lower = cleaned.toLowerCase();
  if (lower === "petrol") return "Petrol";
  if (lower === "diesel") return "Diesel";
  if (lower === "cng") return "CNG";
  if (lower === "electric" || lower === "ev") return "Electric";
  return cleaned;
}

/** Resolves a variant's primary fuel type from its explicit fuelType or powertrain text. */
export function getVariantFuelType(
  variant: VehicleVariant,
  vehicleFuelTypes?: string[]
): string {
  if (variant.fuelType?.trim()) {
    return normalizeFuelLabel(variant.fuelType);
  }
  const haystack = `${variant.name} ${variant.powertrain}`.toLowerCase();
  if (/\bcng\b/.test(haystack)) return "CNG";
  if (/\bpetrol\b|\btgdi\b|\bmstallion\b/.test(haystack)) return "Petrol";
  if (/\bdiesel\b|\bmhawk\b|\bmdi\b|\bm2di/.test(haystack)) return "Diesel";
  if (/\belectric\b|\bkwh\b|\bev\b|\blfp\b|\bli-ion\b|\bbattery\b/.test(haystack)) {
    return "Electric";
  }
  if (vehicleFuelTypes && vehicleFuelTypes.length > 0) {
    return normalizeFuelLabel(vehicleFuelTypes[0]);
  }
  return "Diesel";
}

/** Matches either explicit variant fuelType or legacy multi-fuel powertrain descriptions. */
export function variantMatchesFuel(
  variant: VehicleVariant,
  fuelType: string,
  vehicleFuelTypes?: string[]
): boolean {
  const target = normalizeFuelLabel(fuelType).toLowerCase();
  if (!target || target === "all") return true;
  if (variant.fuelType?.trim()) {
    return normalizeFuelLabel(variant.fuelType).toLowerCase() === target;
  }
  const resolved = getVariantFuelType(variant, vehicleFuelTypes).toLowerCase();
  if (resolved === target) return true;
  return `${variant.name} ${variant.powertrain}`.toLowerCase().includes(target);
}

/** Returns unique normalized fuel options available on a vehicle in consistent display order. */
export function getVehicleFuelOptions(
  vehicle: Pick<Vehicle, "fuelTypes" | "variants">
): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  for (const raw of vehicle.fuelTypes) {
    const label = normalizeFuelLabel(raw);
    if (label && !seen.has(label.toLowerCase())) {
      seen.add(label.toLowerCase());
      ordered.push(label);
    }
  }

  for (const variant of vehicle.variants) {
    if (variant.fuelType?.trim()) {
      const label = normalizeFuelLabel(variant.fuelType);
      if (label && !seen.has(label.toLowerCase())) {
        seen.add(label.toLowerCase());
        ordered.push(label);
      }
    }
  }

  return ordered;
}

/** Finds the lowest-priced (or first) variant for a chosen fuel option. */
export function getFuelStartingVariant(
  vehicle: Pick<Vehicle, "fuelTypes" | "variants">,
  fuelType: string
): VehicleVariant | null {
  const matches = vehicle.variants.filter((v) =>
    variantMatchesFuel(v, fuelType, vehicle.fuelTypes)
  );
  if (matches.length === 0) return null;

  const priced = matches
    .filter((v) => v.exShowroomPrice > 0)
    .sort((a, b) => a.exShowroomPrice - b.exShowroomPrice);
  return priced[0] || matches[0];
}

export function getFuelBadgeClass(fuelType: string): string {
  switch (normalizeFuelLabel(fuelType)) {
    case "Petrol":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "Diesel":
      return "border-slate-300 bg-slate-100 text-slate-800";
    case "CNG":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "Electric":
      return "border-sky-200 bg-sky-50 text-sky-800";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}
