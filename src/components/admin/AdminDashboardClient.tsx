"use client";

import {
  Building2,
  CarFront,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  Lock,
  LogOut,
  MessageSquareQuote,
  Settings,
  Tag,
  Wrench,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type {
  Category,
  DealershipLocation,
  Enquiry,
  HeroBanner,
  Offer,
  ServiceBooking,
  SiteSettings,
  Testimonial,
  Vehicle,
} from "@/lib/types";
import {
  AdminBannersPanel,
  AdminCategoriesPanel,
  AdminOffersPanel,
  AdminVehiclesPanel,
} from "./AdminCatalogPanels";
import {
  AdminLocationsPanel,
  AdminSettingsPanel,
  AdminTestimonialsPanel,
} from "./AdminContentPanels";
import {
  AdminEnquiriesPanel,
  AdminServicePanel,
} from "./AdminLeadsPanels";

interface OverviewData {
  storageMode?: "postgres" | "vercel-tmp" | "local-sqlite";
  settings: SiteSettings;
  banners: HeroBanner[];
  categories: Category[];
  vehicles: Vehicle[];
  offers: Offer[];
  locations: DealershipLocation[];
  testimonials: Testimonial[];
  serviceBookings: ServiceBooking[];
  enquiries: Enquiry[];
}

type AdminTab =
  | "enquiries"
  | "service"
  | "vehicles"
  | "categories"
  | "banners"
  | "offers"
  | "locations"
  | "testimonials"
  | "settings";

export function AdminDashboardClient() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [data, setData] = useState<OverviewData | null>(null);
  const [tab, setTab] = useState<AdminTab>("enquiries");

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (res.ok) {
      const json = (await res.json()) as OverviewData;
      setData(json);
      setAuthenticated(true);
      router.refresh();
    }
  }, [router]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      setAuthError("Incorrect username or password. Please try again.");
      return;
    }
    setUsername("");
    setPassword("");
    await loadOverview();
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setData(null);
  }

  if (authenticated === null) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        Loading MGB Mobiles Admin Dashboard...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F4F5F7] px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-md space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E31837]/10 text-[#E31837]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-[#0B192C]">
                MGB Mobiles Admin Portal
              </h1>
              <p className="text-xs text-slate-500">
                Dealership Staff & Content Management
              </p>
            </div>
          </div>

          {authError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {authError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Username
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#E31837] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#C0122D]"
          >
            Sign In to Dashboard
          </button>
        </form>
      </div>
    );
  }

  if (!data) return null;

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    {
      id: "enquiries",
      label: "Enquiries & Finance",
      icon: Inbox,
      count: data.enquiries.length,
    },
    {
      id: "service",
      label: "Service Requests",
      icon: Wrench,
      count: data.serviceBookings.length,
    },
    {
      id: "vehicles",
      label: "Vehicles",
      icon: CarFront,
      count: data.vehicles.length,
    },
    {
      id: "categories",
      label: "Categories",
      icon: FolderKanban,
      count: data.categories.length,
    },
    {
      id: "banners",
      label: "Hero Banners",
      icon: ImageIcon,
      count: data.banners.length,
    },
    { id: "offers", label: "Offers", icon: Tag, count: data.offers.length },
    {
      id: "locations",
      label: "Locations",
      icon: Building2,
      count: data.locations.length,
    },
    {
      id: "testimonials",
      label: "Testimonials",
      icon: MessageSquareQuote,
      count: data.testimonials.length,
    },
    { id: "settings", label: "About & Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <div className="bg-[#0B192C] py-6 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#E31837]">
              MGB Mobiles • Anantapur
            </span>
            <h1 className="font-heading text-2xl font-bold">
              Dealership Admin Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPI Summary Bar */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 space-y-4">
        {data.storageMode === "vercel-tmp" && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
            <strong>Supabase Database Not Connected Yet:</strong> Connect{" "}
            <strong>Supabase</strong> in Vercel Storage (or add{" "}
            <code>POSTGRES_URL</code> / <code>DATABASE_URL</code> in Vercel Environment
            Variables) and redeploy. Until then, changes saved here only affect a
            temporary instance and will not sync to the public website.
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          <KpiCard
            label="New Leads / Enquiries"
            value={data.enquiries.filter((e) => e.status === "New").length}
            sub={`${data.enquiries.length} total leads`}
          />
          <KpiCard
            label="Pending Service"
            value={
              data.serviceBookings.filter((s) => s.status === "Pending").length
            }
            sub={`${data.serviceBookings.length} total requests`}
          />
          <KpiCard
            label="Offered Vehicles"
            value={data.vehicles.filter((v) => v.isActive).length}
            sub={`${data.offers.filter((o) => o.isActive).length} configured offers`}
          />
        </div>
      </div>

      {/* Workspace Tabs + Content */}
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? "bg-[#E31837] text-white"
                      : "text-[#0B192C] hover:bg-slate-100"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 lg:col-span-9">
          {tab === "enquiries" && (
            <AdminEnquiriesPanel
              enquiries={data.enquiries}
              onReload={loadOverview}
            />
          )}
          {tab === "service" && (
            <AdminServicePanel
              bookings={data.serviceBookings}
              onReload={loadOverview}
            />
          )}
          {tab === "vehicles" && (
            <AdminVehiclesPanel
              vehicles={data.vehicles}
              categories={data.categories}
              onReload={loadOverview}
            />
          )}
          {tab === "categories" && (
            <AdminCategoriesPanel
              categories={data.categories}
              onReload={loadOverview}
            />
          )}
          {tab === "banners" && (
            <AdminBannersPanel
              banners={data.banners}
              onReload={loadOverview}
            />
          )}
          {tab === "offers" && (
            <AdminOffersPanel
              offers={data.offers}
              vehicles={data.vehicles}
              onReload={loadOverview}
            />
          )}
          {tab === "locations" && (
            <AdminLocationsPanel
              locations={data.locations}
              onReload={loadOverview}
            />
          )}
          {tab === "testimonials" && (
            <AdminTestimonialsPanel
              testimonials={data.testimonials}
              onReload={loadOverview}
            />
          )}
          {tab === "settings" && (
            <AdminSettingsPanel
              settings={data.settings}
              onReload={loadOverview}
            />
          )}
        </section>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: number;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div className="mt-1 font-heading text-2xl font-bold text-[#0B192C]">
        {value}
      </div>
      <div className="mt-0.5 text-xs text-slate-500">{sub}</div>
    </div>
  );
}
