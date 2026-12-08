"use client";

import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import {
  getFuelStartingVariant,
  getVehicleFuelOptions,
  normalizeFuelLabel,
} from "@/lib/fuel";
import type { Category, Offer, Vehicle } from "@/lib/types";
import { formatINR } from "@/lib/validators";
import { VehicleCard } from "./VehicleCard";

export function VehicleCatalogueClient({
  categories,
  vehicles,
  offers,
  initialCategory = "",
  initialQuery = "",
  initialFuel = "All",
}: {
  categories: Category[];
  vehicles: Vehicle[];
  offers: Offer[];
  initialCategory?: string;
  initialQuery?: string;
  initialFuel?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [fuelFilter, setFuelFilter] = useState(
    initialFuel && initialFuel !== "All" ? normalizeFuelLabel(initialFuel) : "All"
  );
  const [transmissionFilter, setTransmissionFilter] = useState("All");
  const [maxPrice, setMaxPrice] = useState(3500000);
  const [sortBy, setSortBy] = useState<"popularity" | "price-asc" | "price-desc">(
    "popularity"
  );

  const allFuels = useMemo(() => {
    const preferredOrder = ["Petrol", "Diesel", "CNG", "Electric"];
    const found = new Set<string>();
    vehicles.forEach((v) =>
      getVehicleFuelOptions(v).forEach((f) => found.add(f))
    );
    const ordered = preferredOrder.filter((f) => found.has(f));
    for (const f of found) {
      if (!ordered.includes(f)) ordered.push(f);
    }
    return ["All", ...ordered];
  }, [vehicles]);

  const allTransmissions = useMemo(() => {
    const s = new Set<string>();
    vehicles.forEach((v) => v.transmissions.forEach((t) => s.add(t)));
    return ["All", ...Array.from(s)];
  }, [vehicles]);

  const categoryVehicles = useMemo(
    () =>
      selectedCategory
        ? vehicles.filter((v) => v.categorySlug === selectedCategory)
        : vehicles,
    [vehicles, selectedCategory]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = categoryVehicles.filter((v) => {
      if (
        q &&
        !v.name.toLowerCase().includes(q) &&
        !v.tagline.toLowerCase().includes(q) &&
        !v.engineSpec.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (
        fuelFilter !== "All" &&
        !getVehicleFuelOptions(v).some(
          (f) => f.toLowerCase() === fuelFilter.toLowerCase()
        )
      ) {
        return false;
      }
      if (
        transmissionFilter !== "All" &&
        !v.transmissions.includes(transmissionFilter)
      ) {
        return false;
      }
      const effectivePrice =
        fuelFilter !== "All"
          ? (getFuelStartingVariant(v, fuelFilter)?.exShowroomPrice ??
            v.startingPrice)
          : v.startingPrice;
      if (effectivePrice > maxPrice) return false;
      return true;
    });

    const getSortPrice = (v: Vehicle) =>
      fuelFilter !== "All"
        ? (getFuelStartingVariant(v, fuelFilter)?.exShowroomPrice ??
          v.startingPrice)
        : v.startingPrice;

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return getSortPrice(a) - getSortPrice(b);
      if (sortBy === "price-desc") return getSortPrice(b) - getSortPrice(a);
      return b.popularityScore - a.popularityScore;
    });
  }, [
    categoryVehicles,
    searchQuery,
    fuelFilter,
    transmissionFilter,
    maxPrice,
    sortBy,
  ]);

  function resetFilters() {
    setSelectedCategory("");
    setSearchQuery("");
    setFuelFilter("All");
    setTransmissionFilter("All");
    setMaxPrice(3500000);
    setSortBy("popularity");
  }

  return (
    <div className="space-y-8">
      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("")}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            selectedCategory === ""
              ? "bg-[#E31837] text-white"
              : "border border-slate-300 bg-white text-[#0B192C] hover:border-[#0B192C]"
          }`}
        >
          All Vehicles ({vehicles.length})
        </button>
        {categories.map((cat) => {
          const count = vehicles.filter((v) => v.categorySlug === cat.slug).length;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat.slug
                  ? "bg-[#E31837] text-white"
                  : "border border-slate-300 bg-white text-[#0B192C] hover:border-[#0B192C]"
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Fuel Type Quick Selector Pills (Petrol / Diesel / CNG / Electric) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Choose Fuel:
        </span>
        {allFuels.map((fuel) => {
          const count =
            fuel === "All"
              ? categoryVehicles.length
              : categoryVehicles.filter((v) =>
                  getVehicleFuelOptions(v).some(
                    (f) => f.toLowerCase() === fuel.toLowerCase()
                  )
                ).length;
          return (
            <button
              key={fuel}
              type="button"
              onClick={() => setFuelFilter(fuel)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                fuelFilter === fuel
                  ? "bg-[#0B192C] text-white"
                  : "border border-slate-300 bg-white text-[#0B192C] hover:border-[#0B192C]"
              }`}
            >
              {fuel === "All" ? "All Fuels" : fuel} ({count})
            </button>
          );
        })}
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B192C]">
            <SlidersHorizontal className="h-4 w-4 text-[#E31837]" />
            Filter & Sort Vehicles
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#E31837]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search model or engine..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-[#E31837] focus:outline-none"
            />
          </div>

          {/* Fuel Type */}
          <select
            value={fuelFilter}
            onChange={(e) => setFuelFilter(e.target.value)}
            aria-label="Filter by Fuel Type"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
          >
            {allFuels.map((fuel) => (
              <option key={fuel} value={fuel}>
                Fuel: {fuel}
              </option>
            ))}
          </select>

          {/* Transmission */}
          <select
            value={transmissionFilter}
            onChange={(e) => setTransmissionFilter(e.target.value)}
            aria-label="Filter by Transmission"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
          >
            {allTransmissions.map((t) => (
              <option key={t} value={t}>
                Transmission: {t}
              </option>
            ))}
          </select>

          {/* Price Range */}
          <div className="flex flex-col justify-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <div className="flex justify-between text-[11px] font-semibold text-slate-600">
              <span>Max Starting Price</span>
              <span className="text-[#E31837]">{formatINR(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={200000}
              max={3500000}
              step={100000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-1 w-full accent-[#E31837]"
            />
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as "popularity" | "price-asc" | "price-desc"
              )
            }
            aria-label="Sort Vehicles"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="price-asc">Sort: Price Low to High</option>
            <option value="price-desc">Sort: Price High to Low</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-slate-600">
        Showing <span className="font-bold text-[#0B192C]">{filtered.length}</span>{" "}
        Mahindra {filtered.length === 1 ? "vehicle" : "vehicles"}
      </div>

      {/* Vehicle Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <h3 className="font-heading text-lg font-bold text-[#0B192C]">
            No Matching Vehicles Found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your price ceiling, fuel type, or search terms.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg bg-[#E31837] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Show All Vehicles
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle) => {
            const matchingOffer = offers.find(
              (o) =>
                o.vehicleSlug === vehicle.slug ||
                o.vehicleName.toLowerCase() === vehicle.name.toLowerCase()
            );
            return (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                activeOffer={matchingOffer}
                selectedFuel={fuelFilter}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
