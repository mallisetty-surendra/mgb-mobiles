import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  DEFAULT_SITE_SETTINGS,
  SEED_CATEGORIES,
  SEED_HERO_BANNERS,
  SEED_LOCATIONS,
  SEED_OFFERS,
  SEED_TESTIMONIALS,
  SEED_VEHICLES,
} from "./seed";
import type {
  Category,
  DealershipLocation,
  Enquiry,
  EnquiryType,
  HeroBanner,
  Offer,
  ServiceBooking,
  SiteSettings,
  TestDriveBooking,
  Testimonial,
  Vehicle,
  VehicleLabel,
} from "./types";
import { slugify, todayISODate } from "./validators";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "mgb-mobiles.db");

let dbInstance: DatabaseSync | null = null;

function parseJSON<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  seedIfEmpty(db);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hero_banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      vehicle_name TEXT NOT NULL,
      badge_text TEXT NOT NULL,
      image_url TEXT NOT NULL,
      primary_cta_label TEXT NOT NULL,
      primary_cta_href TEXT NOT NULL,
      secondary_cta_label TEXT NOT NULL,
      secondary_cta_href TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      tagline TEXT NOT NULL,
      starting_price INTEGER NOT NULL DEFAULT 0,
      price_display TEXT NOT NULL,
      fuel_types TEXT NOT NULL DEFAULT '[]',
      transmissions TEXT NOT NULL DEFAULT '[]',
      seating_capacity TEXT NOT NULL DEFAULT '',
      mileage_or_range TEXT NOT NULL DEFAULT '',
      engine_spec TEXT NOT NULL DEFAULT '',
      power_spec TEXT NOT NULL DEFAULT '',
      torque_spec TEXT NOT NULL DEFAULT '',
      safety_note TEXT NOT NULL DEFAULT '',
      primary_image TEXT NOT NULL,
      exterior_images TEXT NOT NULL DEFAULT '[]',
      interior_images TEXT NOT NULL DEFAULT '[]',
      colors TEXT NOT NULL DEFAULT '[]',
      variants TEXT NOT NULL DEFAULT '[]',
      safety_features TEXT NOT NULL DEFAULT '[]',
      interior_features TEXT NOT NULL DEFAULT '[]',
      tech_features TEXT NOT NULL DEFAULT '[]',
      brochure_url TEXT NOT NULL DEFAULT '',
      labels TEXT NOT NULL DEFAULT '[]',
      popularity_score INTEGER NOT NULL DEFAULT 50,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS offers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      offer_type TEXT NOT NULL,
      vehicle_slug TEXT NOT NULL DEFAULT '',
      vehicle_name TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      offer_amount TEXT NOT NULL,
      description TEXT NOT NULL,
      valid_until TEXT NOT NULL,
      terms TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      pincode TEXT NOT NULL,
      phone TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      business_hours TEXT NOT NULL,
      map_embed_url TEXT NOT NULL,
      directions_url TEXT NOT NULL,
      is_primary INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      location TEXT NOT NULL,
      vehicle_purchased TEXT NOT NULL DEFAULT '',
      review TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      is_approved INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS test_drive_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      category_slug TEXT NOT NULL,
      vehicle_name TEXT NOT NULL,
      preferred_showroom TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      preferred_time TEXT NOT NULL,
      city TEXT NOT NULL,
      consent INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'Pending',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS service_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      vehicle_model TEXT NOT NULL,
      registration_number TEXT NOT NULL,
      service_type TEXT NOT NULL,
      preferred_centre TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      comments TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      enquiry_type TEXT NOT NULL,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      vehicle_name TEXT NOT NULL DEFAULT '',
      offer_title TEXT NOT NULL DEFAULT '',
      loan_amount INTEGER,
      tenure_months INTEGER,
      down_payment INTEGER,
      city TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL
    );
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const now = new Date().toISOString();

  const settingsCount = (
    db.prepare("SELECT COUNT(*) as c FROM site_settings").get() as { c: number }
  ).c;
  if (settingsCount === 0) {
    db.prepare(
      "INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)"
    ).run("main", JSON.stringify(DEFAULT_SITE_SETTINGS), now);
  }

  const bannerCount = (
    db.prepare("SELECT COUNT(*) as c FROM hero_banners").get() as { c: number }
  ).c;
  if (bannerCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO hero_banners (
        title, subtitle, vehicle_name, badge_text, image_url,
        primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
        sort_order, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const b of SEED_HERO_BANNERS) {
      stmt.run(
        b.title,
        b.subtitle,
        b.vehicleName,
        b.badgeText,
        b.imageUrl,
        b.primaryCtaLabel,
        b.primaryCtaHref,
        b.secondaryCtaLabel,
        b.secondaryCtaHref,
        b.sortOrder,
        b.isActive ? 1 : 0
      );
    }
  }

  const catCount = (
    db.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number }
  ).c;
  if (catCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO categories (slug, name, tagline, description, image_url, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const c of SEED_CATEGORIES) {
      stmt.run(
        c.slug,
        c.name,
        c.tagline,
        c.description,
        c.imageUrl,
        c.sortOrder,
        c.isActive ? 1 : 0
      );
    }
  }

  const vehCount = (
    db.prepare("SELECT COUNT(*) as c FROM vehicles").get() as { c: number }
  ).c;
  if (vehCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO vehicles (
        slug, name, category_slug, tagline, starting_price, price_display,
        fuel_types, transmissions, seating_capacity, mileage_or_range,
        engine_spec, power_spec, torque_spec, safety_note, primary_image,
        exterior_images, interior_images, colors, variants,
        safety_features, interior_features, tech_features, brochure_url,
        labels, popularity_score, is_active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const v of SEED_VEHICLES) {
      stmt.run(
        v.slug,
        v.name,
        v.categorySlug,
        v.tagline,
        v.startingPrice,
        v.priceDisplay,
        JSON.stringify(v.fuelTypes),
        JSON.stringify(v.transmissions),
        v.seatingCapacity,
        v.mileageOrRange,
        v.engineSpec,
        v.powerSpec,
        v.torqueSpec,
        v.safetyNote,
        v.primaryImage,
        JSON.stringify(v.exteriorImages),
        JSON.stringify(v.interiorImages),
        JSON.stringify(v.colors),
        JSON.stringify(v.variants),
        JSON.stringify(v.safetyFeatures),
        JSON.stringify(v.interiorFeatures),
        JSON.stringify(v.techFeatures),
        v.brochureUrl,
        JSON.stringify(v.labels),
        v.popularityScore,
        v.isActive ? 1 : 0,
        now,
        now
      );
    }
  }

  const offerCount = (
    db.prepare("SELECT COUNT(*) as c FROM offers").get() as { c: number }
  ).c;
  if (offerCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO offers (
        title, offer_type, vehicle_slug, vehicle_name, image_url,
        offer_amount, description, valid_until, terms, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const o of SEED_OFFERS) {
      stmt.run(
        o.title,
        o.offerType,
        o.vehicleSlug,
        o.vehicleName,
        o.imageUrl,
        o.offerAmount,
        o.description,
        o.validUntil,
        o.terms,
        o.isActive ? 1 : 0,
        now
      );
    }
  }

  const locCount = (
    db.prepare("SELECT COUNT(*) as c FROM locations").get() as { c: number }
  ).c;
  if (locCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO locations (
        name, type, address, city, pincode, phone, whatsapp,
        business_hours, map_embed_url, directions_url, is_primary, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const l of SEED_LOCATIONS) {
      stmt.run(
        l.name,
        l.type,
        l.address,
        l.city,
        l.pincode,
        l.phone,
        l.whatsapp,
        l.businessHours,
        l.mapEmbedUrl,
        l.directionsUrl,
        l.isPrimary ? 1 : 0,
        l.isActive ? 1 : 0
      );
    }
  }

  const testCount = (
    db.prepare("SELECT COUNT(*) as c FROM testimonials").get() as { c: number }
  ).c;
  if (testCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO testimonials (
        customer_name, location, vehicle_purchased, review, rating, is_approved, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const t of SEED_TESTIMONIALS) {
      stmt.run(
        t.customerName,
        t.location,
        t.vehiclePurchased,
        t.review,
        t.rating,
        t.isApproved ? 1 : 0,
        t.isActive ? 1 : 0,
        now
      );
    }
  }
}

// --- Mappers ---

type Row = Record<string, unknown>;

function mapHeroBanner(row: Row): HeroBanner {
  return {
    id: Number(row.id),
    title: String(row.title),
    subtitle: String(row.subtitle),
    vehicleName: String(row.vehicle_name),
    badgeText: String(row.badge_text),
    imageUrl: String(row.image_url),
    primaryCtaLabel: String(row.primary_cta_label),
    primaryCtaHref: String(row.primary_cta_href),
    secondaryCtaLabel: String(row.secondary_cta_label),
    secondaryCtaHref: String(row.secondary_cta_href),
    sortOrder: Number(row.sort_order),
    isActive: Boolean(row.is_active),
  };
}

function mapCategory(row: Row): Category {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline),
    description: String(row.description),
    imageUrl: String(row.image_url),
    sortOrder: Number(row.sort_order),
    isActive: Boolean(row.is_active),
  };
}

function mapVehicle(row: Row): Vehicle {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    categorySlug: String(row.category_slug),
    tagline: String(row.tagline),
    startingPrice: Number(row.starting_price),
    priceDisplay: String(row.price_display),
    fuelTypes: parseJSON<string[]>(row.fuel_types, []),
    transmissions: parseJSON<string[]>(row.transmissions, []),
    seatingCapacity: String(row.seating_capacity),
    mileageOrRange: String(row.mileage_or_range),
    engineSpec: String(row.engine_spec),
    powerSpec: String(row.power_spec),
    torqueSpec: String(row.torque_spec),
    safetyNote: String(row.safety_note),
    primaryImage: String(row.primary_image),
    exteriorImages: parseJSON<string[]>(row.exterior_images, []),
    interiorImages: parseJSON<string[]>(row.interior_images, []),
    colors: parseJSON(row.colors, []),
    variants: parseJSON(row.variants, []),
    safetyFeatures: parseJSON<string[]>(row.safety_features, []),
    interiorFeatures: parseJSON<string[]>(row.interior_features, []),
    techFeatures: parseJSON<string[]>(row.tech_features, []),
    brochureUrl: String(row.brochure_url),
    labels: parseJSON<VehicleLabel[]>(row.labels, []),
    popularityScore: Number(row.popularity_score),
    isActive: Boolean(row.is_active),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapOffer(row: Row): Offer {
  return {
    id: Number(row.id),
    title: String(row.title),
    offerType: String(row.offer_type) as Offer["offerType"],
    vehicleSlug: String(row.vehicle_slug),
    vehicleName: String(row.vehicle_name),
    imageUrl: String(row.image_url),
    offerAmount: String(row.offer_amount),
    description: String(row.description),
    validUntil: String(row.valid_until),
    terms: String(row.terms),
    isActive: Boolean(row.is_active),
    createdAt: String(row.created_at),
  };
}

function mapLocation(row: Row): DealershipLocation {
  return {
    id: Number(row.id),
    name: String(row.name),
    type: String(row.type) as DealershipLocation["type"],
    address: String(row.address),
    city: String(row.city),
    pincode: String(row.pincode),
    phone: String(row.phone),
    whatsapp: String(row.whatsapp),
    businessHours: String(row.business_hours),
    mapEmbedUrl: String(row.map_embed_url),
    directionsUrl: String(row.directions_url),
    isPrimary: Boolean(row.is_primary),
    isActive: Boolean(row.is_active),
  };
}

function mapTestimonial(row: Row): Testimonial {
  return {
    id: Number(row.id),
    customerName: String(row.customer_name),
    location: String(row.location),
    vehiclePurchased: String(row.vehicle_purchased),
    review: String(row.review),
    rating: Number(row.rating),
    isApproved: Boolean(row.is_approved),
    isActive: Boolean(row.is_active),
    createdAt: String(row.created_at),
  };
}

function mapTestDrive(row: Row): TestDriveBooking {
  return {
    id: Number(row.id),
    fullName: String(row.full_name),
    mobile: String(row.mobile),
    email: String(row.email),
    categorySlug: String(row.category_slug),
    vehicleName: String(row.vehicle_name),
    preferredShowroom: String(row.preferred_showroom),
    preferredDate: String(row.preferred_date),
    preferredTime: String(row.preferred_time),
    city: String(row.city),
    consent: Boolean(row.consent),
    status: String(row.status) as TestDriveBooking["status"],
    notes: String(row.notes),
    createdAt: String(row.created_at),
  };
}

function mapServiceBooking(row: Row): ServiceBooking {
  return {
    id: Number(row.id),
    customerName: String(row.customer_name),
    mobile: String(row.mobile),
    vehicleModel: String(row.vehicle_model),
    registrationNumber: String(row.registration_number),
    serviceType: String(row.service_type),
    preferredCentre: String(row.preferred_centre),
    preferredDate: String(row.preferred_date),
    comments: String(row.comments),
    status: String(row.status) as ServiceBooking["status"],
    createdAt: String(row.created_at),
  };
}

function mapEnquiry(row: Row): Enquiry {
  return {
    id: Number(row.id),
    enquiryType: String(row.enquiry_type) as EnquiryType,
    fullName: String(row.full_name),
    mobile: String(row.mobile),
    email: String(row.email),
    vehicleName: String(row.vehicle_name),
    offerTitle: String(row.offer_title),
    loanAmount: row.loan_amount !== null ? Number(row.loan_amount) : null,
    tenureMonths: row.tenure_months !== null ? Number(row.tenure_months) : null,
    downPayment: row.down_payment !== null ? Number(row.down_payment) : null,
    city: String(row.city),
    message: String(row.message),
    status: String(row.status) as Enquiry["status"],
    createdAt: String(row.created_at),
  };
}

// --- Queries & Mutations ---

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = 'main'")
    .get() as { value: string } | undefined;
  return row ? { ...DEFAULT_SITE_SETTINGS, ...parseJSON(row.value, {}) } : DEFAULT_SITE_SETTINGS;
}

export function updateSiteSettings(settings: SiteSettings): SiteSettings {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO site_settings (key, value, updated_at) VALUES ('main', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(JSON.stringify(settings), now);
  return getSiteSettings();
}

export function getHeroBanners(includeInactive = false): HeroBanner[] {
  const db = getDb();
  const sql = includeInactive
    ? "SELECT * FROM hero_banners ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM hero_banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC";
  return (db.prepare(sql).all() as Row[]).map(mapHeroBanner);
}

export function saveHeroBanner(banner: Omit<HeroBanner, "id"> & { id?: number }): HeroBanner {
  const db = getDb();
  if (banner.id) {
    db.prepare(`
      UPDATE hero_banners SET
        title = ?, subtitle = ?, vehicle_name = ?, badge_text = ?, image_url = ?,
        primary_cta_label = ?, primary_cta_href = ?, secondary_cta_label = ?, secondary_cta_href = ?,
        sort_order = ?, is_active = ?
      WHERE id = ?
    `).run(
      banner.title,
      banner.subtitle,
      banner.vehicleName,
      banner.badgeText,
      banner.imageUrl,
      banner.primaryCtaLabel,
      banner.primaryCtaHref,
      banner.secondaryCtaLabel,
      banner.secondaryCtaHref,
      banner.sortOrder,
      banner.isActive ? 1 : 0,
      banner.id
    );
    return mapHeroBanner(
      db.prepare("SELECT * FROM hero_banners WHERE id = ?").get(banner.id) as Row
    );
  }
  const res = db
    .prepare(`
      INSERT INTO hero_banners (
        title, subtitle, vehicle_name, badge_text, image_url,
        primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
        sort_order, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      banner.title,
      banner.subtitle,
      banner.vehicleName,
      banner.badgeText,
      banner.imageUrl,
      banner.primaryCtaLabel,
      banner.primaryCtaHref,
      banner.secondaryCtaLabel,
      banner.secondaryCtaHref,
      banner.sortOrder,
      banner.isActive ? 1 : 0
    );
  return mapHeroBanner(
    db.prepare("SELECT * FROM hero_banners WHERE id = ?").get(res.lastInsertRowid) as Row
  );
}

export function deleteHeroBanner(id: number): void {
  getDb().prepare("DELETE FROM hero_banners WHERE id = ?").run(id);
}

export function getCategories(includeInactive = false): Category[] {
  const db = getDb();
  const sql = includeInactive
    ? "SELECT * FROM categories ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC";
  return (db.prepare(sql).all() as Row[]).map(mapCategory);
}

export function saveCategory(cat: Omit<Category, "id"> & { id?: number }): Category {
  const db = getDb();
  const slug = slugify(cat.slug || cat.name);
  if (cat.id) {
    db.prepare(`
      UPDATE categories SET slug = ?, name = ?, tagline = ?, description = ?, image_url = ?, sort_order = ?, is_active = ?
      WHERE id = ?
    `).run(slug, cat.name, cat.tagline, cat.description, cat.imageUrl, cat.sortOrder, cat.isActive ? 1 : 0, cat.id);
    return mapCategory(db.prepare("SELECT * FROM categories WHERE id = ?").get(cat.id) as Row);
  }
  const res = db
    .prepare(`
      INSERT INTO categories (slug, name, tagline, description, image_url, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    .run(slug, cat.name, cat.tagline, cat.description, cat.imageUrl, cat.sortOrder, cat.isActive ? 1 : 0);
  return mapCategory(db.prepare("SELECT * FROM categories WHERE id = ?").get(res.lastInsertRowid) as Row);
}

export function deleteCategory(id: number): void {
  getDb().prepare("DELETE FROM categories WHERE id = ?").run(id);
}

export function getVehicles(includeInactive = false): Vehicle[] {
  const db = getDb();
  const sql = includeInactive
    ? "SELECT * FROM vehicles ORDER BY popularity_score DESC, id ASC"
    : "SELECT * FROM vehicles WHERE is_active = 1 ORDER BY popularity_score DESC, id ASC";
  return (db.prepare(sql).all() as Row[]).map(mapVehicle);
}

export function getVehicleBySlug(slug: string, includeInactive = false): Vehicle | null {
  const db = getDb();
  const sql = includeInactive
    ? "SELECT * FROM vehicles WHERE slug = ?"
    : "SELECT * FROM vehicles WHERE slug = ? AND is_active = 1";
  const row = db.prepare(sql).get(slug) as Row | undefined;
  return row ? mapVehicle(row) : null;
}

export function saveVehicle(
  v: Omit<Vehicle, "id" | "createdAt" | "updatedAt"> & { id?: number }
): Vehicle {
  const db = getDb();
  const now = new Date().toISOString();
  const slug = slugify(v.slug || v.name);
  if (v.id) {
    db.prepare(`
      UPDATE vehicles SET
        slug = ?, name = ?, category_slug = ?, tagline = ?, starting_price = ?, price_display = ?,
        fuel_types = ?, transmissions = ?, seating_capacity = ?, mileage_or_range = ?,
        engine_spec = ?, power_spec = ?, torque_spec = ?, safety_note = ?, primary_image = ?,
        exterior_images = ?, interior_images = ?, colors = ?, variants = ?,
        safety_features = ?, interior_features = ?, tech_features = ?, brochure_url = ?,
        labels = ?, popularity_score = ?, is_active = ?, updated_at = ?
      WHERE id = ?
    `).run(
      slug,
      v.name,
      v.categorySlug,
      v.tagline,
      v.startingPrice,
      v.priceDisplay,
      JSON.stringify(v.fuelTypes),
      JSON.stringify(v.transmissions),
      v.seatingCapacity,
      v.mileageOrRange,
      v.engineSpec,
      v.powerSpec,
      v.torqueSpec,
      v.safetyNote,
      v.primaryImage,
      JSON.stringify(v.exteriorImages),
      JSON.stringify(v.interiorImages),
      JSON.stringify(v.colors),
      JSON.stringify(v.variants),
      JSON.stringify(v.safetyFeatures),
      JSON.stringify(v.interiorFeatures),
      JSON.stringify(v.techFeatures),
      v.brochureUrl || `/api/vehicles/${slug}/brochure`,
      JSON.stringify(v.labels),
      v.popularityScore,
      v.isActive ? 1 : 0,
      now,
      v.id
    );
    return mapVehicle(db.prepare("SELECT * FROM vehicles WHERE id = ?").get(v.id) as Row);
  }
  const res = db
    .prepare(`
      INSERT INTO vehicles (
        slug, name, category_slug, tagline, starting_price, price_display,
        fuel_types, transmissions, seating_capacity, mileage_or_range,
        engine_spec, power_spec, torque_spec, safety_note, primary_image,
        exterior_images, interior_images, colors, variants,
        safety_features, interior_features, tech_features, brochure_url,
        labels, popularity_score, is_active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      v.name,
      v.categorySlug,
      v.tagline,
      v.startingPrice,
      v.priceDisplay,
      JSON.stringify(v.fuelTypes),
      JSON.stringify(v.transmissions),
      v.seatingCapacity,
      v.mileageOrRange,
      v.engineSpec,
      v.powerSpec,
      v.torqueSpec,
      v.safetyNote,
      v.primaryImage,
      JSON.stringify(v.exteriorImages),
      JSON.stringify(v.interiorImages),
      JSON.stringify(v.colors),
      JSON.stringify(v.variants),
      JSON.stringify(v.safetyFeatures),
      JSON.stringify(v.interiorFeatures),
      JSON.stringify(v.techFeatures),
      v.brochureUrl || `/api/vehicles/${slug}/brochure`,
      JSON.stringify(v.labels),
      v.popularityScore,
      v.isActive ? 1 : 0,
      now,
      now
    );
  return mapVehicle(
    db.prepare("SELECT * FROM vehicles WHERE id = ?").get(res.lastInsertRowid) as Row
  );
}

export function deleteVehicle(id: number): void {
  getDb().prepare("DELETE FROM vehicles WHERE id = ?").run(id);
}

export function getOffers(includeExpiredAndInactive = false): Offer[] {
  const db = getDb();
  if (includeExpiredAndInactive) {
    return (
      db.prepare("SELECT * FROM offers ORDER BY valid_until DESC, id DESC").all() as Row[]
    ).map(mapOffer);
  }
  const today = todayISODate();
  return (
    db
      .prepare(
        "SELECT * FROM offers WHERE is_active = 1 AND valid_until >= ? ORDER BY valid_until ASC, id DESC"
      )
      .all(today) as Row[]
  ).map(mapOffer);
}

export function saveOffer(offer: Omit<Offer, "id" | "createdAt"> & { id?: number }): Offer {
  const db = getDb();
  const now = new Date().toISOString();
  if (offer.id) {
    db.prepare(`
      UPDATE offers SET
        title = ?, offer_type = ?, vehicle_slug = ?, vehicle_name = ?, image_url = ?,
        offer_amount = ?, description = ?, valid_until = ?, terms = ?, is_active = ?
      WHERE id = ?
    `).run(
      offer.title,
      offer.offerType,
      offer.vehicleSlug,
      offer.vehicleName,
      offer.imageUrl,
      offer.offerAmount,
      offer.description,
      offer.validUntil,
      offer.terms,
      offer.isActive ? 1 : 0,
      offer.id
    );
    return mapOffer(db.prepare("SELECT * FROM offers WHERE id = ?").get(offer.id) as Row);
  }
  const res = db
    .prepare(`
      INSERT INTO offers (
        title, offer_type, vehicle_slug, vehicle_name, image_url,
        offer_amount, description, valid_until, terms, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      offer.title,
      offer.offerType,
      offer.vehicleSlug,
      offer.vehicleName,
      offer.imageUrl,
      offer.offerAmount,
      offer.description,
      offer.validUntil,
      offer.terms,
      offer.isActive ? 1 : 0,
      now
    );
  return mapOffer(
    db.prepare("SELECT * FROM offers WHERE id = ?").get(res.lastInsertRowid) as Row
  );
}

export function deleteOffer(id: number): void {
  getDb().prepare("DELETE FROM offers WHERE id = ?").run(id);
}

export function getLocations(includeInactive = false): DealershipLocation[] {
  const db = getDb();
  const sql = includeInactive
    ? "SELECT * FROM locations ORDER BY is_primary DESC, id ASC"
    : "SELECT * FROM locations WHERE is_active = 1 ORDER BY is_primary DESC, id ASC";
  return (db.prepare(sql).all() as Row[]).map(mapLocation);
}

export function saveLocation(
  loc: Omit<DealershipLocation, "id"> & { id?: number }
): DealershipLocation {
  const db = getDb();
  if (loc.id) {
    db.prepare(`
      UPDATE locations SET
        name = ?, type = ?, address = ?, city = ?, pincode = ?, phone = ?, whatsapp = ?,
        business_hours = ?, map_embed_url = ?, directions_url = ?, is_primary = ?, is_active = ?
      WHERE id = ?
    `).run(
      loc.name,
      loc.type,
      loc.address,
      loc.city,
      loc.pincode,
      loc.phone,
      loc.whatsapp,
      loc.businessHours,
      loc.mapEmbedUrl,
      loc.directionsUrl,
      loc.isPrimary ? 1 : 0,
      loc.isActive ? 1 : 0,
      loc.id
    );
    return mapLocation(db.prepare("SELECT * FROM locations WHERE id = ?").get(loc.id) as Row);
  }
  const res = db
    .prepare(`
      INSERT INTO locations (
        name, type, address, city, pincode, phone, whatsapp,
        business_hours, map_embed_url, directions_url, is_primary, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      loc.name,
      loc.type,
      loc.address,
      loc.city,
      loc.pincode,
      loc.phone,
      loc.whatsapp,
      loc.businessHours,
      loc.mapEmbedUrl,
      loc.directionsUrl,
      loc.isPrimary ? 1 : 0,
      loc.isActive ? 1 : 0
    );
  return mapLocation(
    db.prepare("SELECT * FROM locations WHERE id = ?").get(res.lastInsertRowid) as Row
  );
}

export function deleteLocation(id: number): void {
  getDb().prepare("DELETE FROM locations WHERE id = ?").run(id);
}

export function getTestimonials(includeUnapproved = false): Testimonial[] {
  const db = getDb();
  const sql = includeUnapproved
    ? "SELECT * FROM testimonials ORDER BY id DESC"
    : "SELECT * FROM testimonials WHERE is_active = 1 AND is_approved = 1 ORDER BY id DESC";
  return (db.prepare(sql).all() as Row[]).map(mapTestimonial);
}

export function saveTestimonial(
  t: Omit<Testimonial, "id" | "createdAt"> & { id?: number }
): Testimonial {
  const db = getDb();
  const now = new Date().toISOString();
  if (t.id) {
    db.prepare(`
      UPDATE testimonials SET
        customer_name = ?, location = ?, vehicle_purchased = ?, review = ?,
        rating = ?, is_approved = ?, is_active = ?
      WHERE id = ?
    `).run(
      t.customerName,
      t.location,
      t.vehiclePurchased,
      t.review,
      t.rating,
      t.isApproved ? 1 : 0,
      t.isActive ? 1 : 0,
      t.id
    );
    return mapTestimonial(
      db.prepare("SELECT * FROM testimonials WHERE id = ?").get(t.id) as Row
    );
  }
  const res = db
    .prepare(`
      INSERT INTO testimonials (
        customer_name, location, vehicle_purchased, review, rating, is_approved, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      t.customerName,
      t.location,
      t.vehiclePurchased,
      t.review,
      t.rating,
      t.isApproved ? 1 : 0,
      t.isActive ? 1 : 0,
      now
    );
  return mapTestimonial(
    db.prepare("SELECT * FROM testimonials WHERE id = ?").get(res.lastInsertRowid) as Row
  );
}

export function deleteTestimonial(id: number): void {
  getDb().prepare("DELETE FROM testimonials WHERE id = ?").run(id);
}

export function getTestDriveBookings(): TestDriveBooking[] {
  return (
    getDb()
      .prepare("SELECT * FROM test_drive_bookings ORDER BY id DESC")
      .all() as Row[]
  ).map(mapTestDrive);
}

export function createTestDriveBooking(
  data: Omit<TestDriveBooking, "id" | "status" | "notes" | "createdAt">
): TestDriveBooking {
  const now = new Date().toISOString();
  const res = getDb()
    .prepare(`
      INSERT INTO test_drive_bookings (
        full_name, mobile, email, category_slug, vehicle_name, preferred_showroom,
        preferred_date, preferred_time, city, consent, status, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', '', ?)
    `)
    .run(
      data.fullName,
      data.mobile,
      data.email,
      data.categorySlug,
      data.vehicleName,
      data.preferredShowroom,
      data.preferredDate,
      data.preferredTime,
      data.city,
      data.consent ? 1 : 0,
      now
    );
  return mapTestDrive(
    getDb()
      .prepare("SELECT * FROM test_drive_bookings WHERE id = ?")
      .get(res.lastInsertRowid) as Row
  );
}

export function updateTestDriveStatus(
  id: number,
  status: TestDriveBooking["status"],
  notes?: string
): void {
  if (notes !== undefined) {
    getDb()
      .prepare("UPDATE test_drive_bookings SET status = ?, notes = ? WHERE id = ?")
      .run(status, notes, id);
  } else {
    getDb()
      .prepare("UPDATE test_drive_bookings SET status = ? WHERE id = ?")
      .run(status, id);
  }
}

export function getServiceBookings(): ServiceBooking[] {
  return (
    getDb().prepare("SELECT * FROM service_bookings ORDER BY id DESC").all() as Row[]
  ).map(mapServiceBooking);
}

export function createServiceBooking(
  data: Omit<ServiceBooking, "id" | "status" | "createdAt">
): ServiceBooking {
  const now = new Date().toISOString();
  const res = getDb()
    .prepare(`
      INSERT INTO service_bookings (
        customer_name, mobile, vehicle_model, registration_number, service_type,
        preferred_centre, preferred_date, comments, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)
    `)
    .run(
      data.customerName,
      data.mobile,
      data.vehicleModel,
      data.registrationNumber,
      data.serviceType,
      data.preferredCentre,
      data.preferredDate,
      data.comments,
      now
    );
  return mapServiceBooking(
    getDb()
      .prepare("SELECT * FROM service_bookings WHERE id = ?")
      .get(res.lastInsertRowid) as Row
  );
}

export function updateServiceStatus(
  id: number,
  status: ServiceBooking["status"]
): void {
  getDb()
    .prepare("UPDATE service_bookings SET status = ? WHERE id = ?")
    .run(status, id);
}

export function getEnquiries(): Enquiry[] {
  return (
    getDb().prepare("SELECT * FROM enquiries ORDER BY id DESC").all() as Row[]
  ).map(mapEnquiry);
}

export function createEnquiry(
  data: Omit<Enquiry, "id" | "status" | "createdAt">
): Enquiry {
  const now = new Date().toISOString();
  const res = getDb()
    .prepare(`
      INSERT INTO enquiries (
        enquiry_type, full_name, mobile, email, vehicle_name, offer_title,
        loan_amount, tenure_months, down_payment, city, message, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)
    `)
    .run(
      data.enquiryType,
      data.fullName,
      data.mobile,
      data.email,
      data.vehicleName,
      data.offerTitle,
      data.loanAmount,
      data.tenureMonths,
      data.downPayment,
      data.city,
      data.message,
      now
    );
  return mapEnquiry(
    getDb().prepare("SELECT * FROM enquiries WHERE id = ?").get(res.lastInsertRowid) as Row
  );
}

export function updateEnquiryStatus(id: number, status: Enquiry["status"]): void {
  getDb()
    .prepare("UPDATE enquiries SET status = ? WHERE id = ?")
    .run(status, id);
}
