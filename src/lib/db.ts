import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Pool, type PoolClient } from "pg";
import {
  DEFAULT_SITE_SETTINGS,
  SEED_CATEGORIES,
  SEED_HERO_BANNERS,
  SEED_LOCATIONS,
  SEED_OFFERS,
  SEED_TESTIMONIALS,
  SEED_VEHICLES,
} from "./seed";
import { resolveDbPath } from "./storage";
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

type Row = Record<string, unknown>;
type InValue = null | string | number | Uint8Array;

const SCHEMA_SQL = `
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
`;

const SCHEMA_SQL_PG = SCHEMA_SQL.replace(
  /INTEGER PRIMARY KEY AUTOINCREMENT/g,
  "SERIAL PRIMARY KEY"
);

let pgPool: Pool | null = null;
let localDb: DatabaseSync | null = null;
let initPromise: Promise<void> | null = null;

function getPostgresUrl(): string {
  return (
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL ||
    process.env.SUPABASE_DB_URL ||
    process.env.NEON_DATABASE_URL ||
    process.env.POSTGRES_URL_NON_POOLING ||
    ""
  ).trim();
}

function isPostgresEnabled(): boolean {
  return Boolean(getPostgresUrl());
}

export function getDbStorageMode(): "postgres" | "vercel-tmp" | "local-sqlite" {
  if (isPostgresEnabled()) return "postgres";
  return process.env.VERCEL ? "vercel-tmp" : "local-sqlite";
}

function getPgPool(): Pool {
  if (pgPool) return pgPool;
  const rawUrl = getPostgresUrl();
  const useSsl =
    !rawUrl.includes("localhost") &&
    !rawUrl.includes("127.0.0.1") &&
    !rawUrl.includes("sslmode=disable");

  let connectionString = rawUrl;
  if (useSsl) {
    try {
      const parsed = new URL(rawUrl);
      // Strip sslmode so pg-connection-string does not override ssl.rejectUnauthorized
      // on Supabase / cloud poolers with strict verify-full checks.
      parsed.searchParams.delete("sslmode");
      connectionString = parsed.toString();
    } catch {
      connectionString = rawUrl;
    }
  }

  pgPool = new Pool({
    connectionString,
    max: process.env.VERCEL ? 3 : 10,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
  return pgPool;
}

/** Converts SQLite `?` placeholders (outside single-quoted strings) into `$1, $2, ...`. */
function toPgPlaceholders(sql: string): string {
  let out = "";
  let index = 0;
  let inSingleQuote = false;
  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    if (ch === "'") {
      if (inSingleQuote && sql[i + 1] === "'") {
        out += "''";
        i += 1;
        continue;
      }
      inSingleQuote = !inSingleQuote;
      out += ch;
      continue;
    }
    if (ch === "?" && !inSingleQuote) {
      index += 1;
      out += `$${index}`;
      continue;
    }
    out += ch;
  }
  return out;
}

function getLocalDb(): DatabaseSync {
  if (localDb) return localDb;
  localDb = new DatabaseSync(resolveDbPath());
  localDb.exec("PRAGMA journal_mode = WAL;");
  localDb.exec("PRAGMA foreign_keys = ON;");
  return localDb;
}

function parseJSON<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function dbAll(sql: string, args: InValue[] = []): Promise<Row[]> {
  await ensureInitialized();
  if (isPostgresEnabled()) {
    const res = await getPgPool().query(toPgPlaceholders(sql), args);
    return res.rows as Row[];
  }
  return getLocalDb().prepare(sql).all(...args) as Row[];
}

async function dbGet(sql: string, args: InValue[] = []): Promise<Row | undefined> {
  await ensureInitialized();
  if (isPostgresEnabled()) {
    const res = await getPgPool().query(toPgPlaceholders(sql), args);
    return (res.rows[0] as Row) || undefined;
  }
  return getLocalDb().prepare(sql).get(...args) as Row | undefined;
}

async function dbRun(
  sql: string,
  args: InValue[] = []
): Promise<{ lastInsertRowid: number }> {
  await ensureInitialized();
  if (isPostgresEnabled()) {
    let pgSql = toPgPlaceholders(sql);
    if (
      /^\s*INSERT\b/i.test(pgSql) &&
      !/\bON\s+CONFLICT\b/i.test(pgSql) &&
      !/\bRETURNING\b/i.test(pgSql)
    ) {
      pgSql = `${pgSql.replace(/;\s*$/, "")} RETURNING id`;
    }
    const res = await getPgPool().query(pgSql, args);
    const id = (res.rows[0] as { id?: unknown } | undefined)?.id;
    return { lastInsertRowid: id !== undefined ? Number(id) : 0 };
  }
  const res = getLocalDb().prepare(sql).run(...args);
  return { lastInsertRowid: Number(res.lastInsertRowid ?? 0) };
}

async function dbBatch(
  statements: Array<{ sql: string; args: InValue[] }>,
  existingPgClient?: PoolClient
): Promise<void> {
  if (statements.length === 0) return;
  if (isPostgresEnabled()) {
    const client = existingPgClient ?? (await getPgPool().connect());
    const ownsTransaction = !existingPgClient;
    try {
      if (ownsTransaction) {
        await client.query("BEGIN");
      }
      for (const st of statements) {
        await client.query(toPgPlaceholders(st.sql), st.args);
      }
      if (ownsTransaction) {
        await client.query("COMMIT");
      }
    } catch (err) {
      if (ownsTransaction) {
        await client.query("ROLLBACK").catch(() => {});
      }
      throw err;
    } finally {
      if (!existingPgClient) {
        client.release();
      }
    }
    return;
  }
  const db = getLocalDb();
  for (const st of statements) {
    db.prepare(st.sql).run(...st.args);
  }
}

async function ensureInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      if (isPostgresEnabled()) {
        const client = await getPgPool().connect();
        try {
          await client.query("BEGIN");
          // Transaction-scoped advisory lock works on both Session and Transaction (PgBouncer/Supavisor) poolers.
          await client.query("SELECT pg_advisory_xact_lock(73910421)");
          await client.query(SCHEMA_SQL_PG);
          await seedIfEmpty(client);
          await backfillBundledLeadsIfEmpty(client);
          for (const tbl of [
            "hero_banners",
            "categories",
            "vehicles",
            "offers",
            "locations",
            "testimonials",
            "test_drive_bookings",
            "service_bookings",
            "enquiries",
          ]) {
            await client.query(
              `SELECT setval(pg_get_serial_sequence('${tbl}', 'id'), COALESCE((SELECT MAX(id) FROM ${tbl}), 1), (SELECT COUNT(*) > 0 FROM ${tbl}))`
            );
          }
          await client.query("COMMIT");
        } catch (err) {
          await client.query("ROLLBACK").catch(() => {});
          throw err;
        } finally {
          client.release();
        }
      } else {
        getLocalDb().exec(SCHEMA_SQL);
        await seedIfEmpty();
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

async function rawCount(table: string, existingPgClient?: PoolClient): Promise<number> {
  const sql = `SELECT COUNT(*) as c FROM ${table}`;
  if (isPostgresEnabled()) {
    const queryable = existingPgClient ?? getPgPool();
    const res = await queryable.query(sql);
    return Number((res.rows[0] as { c?: unknown } | undefined)?.c ?? 0);
  }
  const row = getLocalDb().prepare(sql).get() as { c: number } | undefined;
  return Number(row?.c ?? 0);
}

/**
 * Copies initial records from the bundled SQLite file into Postgres when empty
 * so existing vehicles, banners, locations, and settings carry over cleanly.
 */
function buildSeedStatementsFromBundledDb():
  | Array<{ sql: string; args: InValue[] }>
  | null {
  const bundledPath = path.join(process.cwd(), "data", "mgb-mobiles.db");
  if (!fs.existsSync(bundledPath)) return null;

  let src: DatabaseSync | null = null;
  try {
    src = new DatabaseSync(bundledPath, { readOnly: true });
    const stmts: Array<{ sql: string; args: InValue[] }> = [];

    const settings = src
      .prepare("SELECT key, value, updated_at FROM site_settings")
      .all() as Row[];
    for (const s of settings) {
      stmts.push({
        sql: "INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT (key) DO NOTHING",
        args: [String(s.key), String(s.value), String(s.updated_at)],
      });
    }

    const banners = src.prepare("SELECT * FROM hero_banners ORDER BY id ASC").all() as Row[];
    for (const b of banners) {
      stmts.push({
        sql: `INSERT INTO hero_banners (
          title, subtitle, vehicle_name, badge_text, image_url,
          primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
          sort_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          String(b.title),
          String(b.subtitle),
          String(b.vehicle_name),
          String(b.badge_text),
          String(b.image_url),
          String(b.primary_cta_label),
          String(b.primary_cta_href),
          String(b.secondary_cta_label),
          String(b.secondary_cta_href),
          Number(b.sort_order),
          Number(b.is_active),
        ],
      });
    }

    const cats = src.prepare("SELECT * FROM categories ORDER BY id ASC").all() as Row[];
    for (const c of cats) {
      stmts.push({
        sql: `INSERT INTO categories (slug, name, tagline, description, image_url, sort_order, is_active)
              VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (slug) DO NOTHING`,
        args: [
          String(c.slug),
          String(c.name),
          String(c.tagline),
          String(c.description),
          String(c.image_url),
          Number(c.sort_order),
          Number(c.is_active),
        ],
      });
    }

    const vehs = src.prepare("SELECT * FROM vehicles ORDER BY id ASC").all() as Row[];
    for (const v of vehs) {
      stmts.push({
        sql: `INSERT INTO vehicles (
          slug, name, category_slug, tagline, starting_price, price_display,
          fuel_types, transmissions, seating_capacity, mileage_or_range,
          engine_spec, power_spec, torque_spec, safety_note, primary_image,
          exterior_images, interior_images, colors, variants,
          safety_features, interior_features, tech_features, brochure_url,
          labels, popularity_score, is_active, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (slug) DO NOTHING`,
        args: [
          String(v.slug),
          String(v.name),
          String(v.category_slug),
          String(v.tagline),
          Number(v.starting_price),
          String(v.price_display),
          String(v.fuel_types),
          String(v.transmissions),
          String(v.seating_capacity),
          String(v.mileage_or_range),
          String(v.engine_spec),
          String(v.power_spec),
          String(v.torque_spec),
          String(v.safety_note),
          String(v.primary_image),
          String(v.exterior_images),
          String(v.interior_images),
          String(v.colors),
          String(v.variants),
          String(v.safety_features),
          String(v.interior_features),
          String(v.tech_features),
          String(v.brochure_url),
          String(v.labels),
          Number(v.popularity_score),
          Number(v.is_active),
          String(v.created_at),
          String(v.updated_at),
        ],
      });
    }

    const offers = src.prepare("SELECT * FROM offers ORDER BY id ASC").all() as Row[];
    for (const o of offers) {
      stmts.push({
        sql: `INSERT INTO offers (
          title, offer_type, vehicle_slug, vehicle_name, image_url,
          offer_amount, description, valid_until, terms, is_active, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          String(o.title),
          String(o.offer_type),
          String(o.vehicle_slug),
          String(o.vehicle_name),
          String(o.image_url),
          String(o.offer_amount),
          String(o.description),
          String(o.valid_until),
          String(o.terms),
          Number(o.is_active),
          String(o.created_at),
        ],
      });
    }

    const locs = src.prepare("SELECT * FROM locations ORDER BY id ASC").all() as Row[];
    for (const l of locs) {
      stmts.push({
        sql: `INSERT INTO locations (
          name, type, address, city, pincode, phone, whatsapp,
          business_hours, map_embed_url, directions_url, is_primary, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          String(l.name),
          String(l.type),
          String(l.address),
          String(l.city),
          String(l.pincode),
          String(l.phone),
          String(l.whatsapp),
          String(l.business_hours),
          String(l.map_embed_url),
          String(l.directions_url),
          Number(l.is_primary),
          Number(l.is_active),
        ],
      });
    }

    const tests = src.prepare("SELECT * FROM testimonials ORDER BY id ASC").all() as Row[];
    for (const t of tests) {
      stmts.push({
        sql: `INSERT INTO testimonials (
          customer_name, location, vehicle_purchased, review, rating, is_approved, is_active, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          String(t.customer_name),
          String(t.location),
          String(t.vehicle_purchased),
          String(t.review),
          Number(t.rating),
          Number(t.is_approved),
          Number(t.is_active),
          String(t.created_at),
        ],
      });
    }

    return vehs.length > 0 ? stmts : null;
  } catch {
    return null;
  } finally {
    src?.close();
  }
}

/**
 * Copies existing enquiries, service bookings, and test-drive requests from the
 * bundled SQLite file when those Postgres tables are empty so prior leads carry over.
 */
async function backfillBundledLeadsIfEmpty(pgClient: PoolClient): Promise<void> {
  const bundledPath = path.join(process.cwd(), "data", "mgb-mobiles.db");
  if (!fs.existsSync(bundledPath)) return;

  const enqCount = await rawCount("enquiries", pgClient);
  const srvCount = await rawCount("service_bookings", pgClient);
  const tdCount = await rawCount("test_drive_bookings", pgClient);
  if (enqCount > 0 && srvCount > 0 && tdCount > 0) return;

  let src: DatabaseSync | null = null;
  try {
    src = new DatabaseSync(bundledPath, { readOnly: true });
    const stmts: Array<{ sql: string; args: InValue[] }> = [];

    if (enqCount === 0) {
      const enquiries = src
        .prepare("SELECT * FROM enquiries ORDER BY id ASC")
        .all() as Row[];
      for (const e of enquiries) {
        stmts.push({
          sql: `INSERT INTO enquiries (
            enquiry_type, full_name, mobile, email, vehicle_name, offer_title,
            loan_amount, tenure_months, down_payment, city, message, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            String(e.enquiry_type),
            String(e.full_name),
            String(e.mobile),
            String(e.email ?? ""),
            String(e.vehicle_name ?? ""),
            String(e.offer_title ?? ""),
            e.loan_amount !== null && e.loan_amount !== undefined
              ? Math.round(Number(e.loan_amount))
              : null,
            e.tenure_months !== null && e.tenure_months !== undefined
              ? Math.round(Number(e.tenure_months))
              : null,
            e.down_payment !== null && e.down_payment !== undefined
              ? Math.round(Number(e.down_payment))
              : null,
            String(e.city ?? ""),
            String(e.message ?? ""),
            String(e.status ?? "New"),
            String(e.created_at),
          ],
        });
      }
    }

    if (srvCount === 0) {
      const services = src
        .prepare("SELECT * FROM service_bookings ORDER BY id ASC")
        .all() as Row[];
      for (const s of services) {
        stmts.push({
          sql: `INSERT INTO service_bookings (
            customer_name, mobile, vehicle_model, registration_number, service_type,
            preferred_centre, preferred_date, comments, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            String(s.customer_name),
            String(s.mobile),
            String(s.vehicle_model),
            String(s.registration_number),
            String(s.service_type),
            String(s.preferred_centre),
            String(s.preferred_date),
            String(s.comments ?? ""),
            String(s.status ?? "Pending"),
            String(s.created_at),
          ],
        });
      }
    }

    if (tdCount === 0) {
      const tds = src
        .prepare("SELECT * FROM test_drive_bookings ORDER BY id ASC")
        .all() as Row[];
      for (const t of tds) {
        stmts.push({
          sql: `INSERT INTO test_drive_bookings (
            full_name, mobile, email, category_slug, vehicle_name, preferred_showroom,
            preferred_date, preferred_time, city, consent, status, notes, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            String(t.full_name),
            String(t.mobile),
            String(t.email ?? ""),
            String(t.category_slug),
            String(t.vehicle_name),
            String(t.preferred_showroom),
            String(t.preferred_date),
            String(t.preferred_time),
            String(t.city),
            Number(t.consent ?? 1),
            String(t.status ?? "Pending"),
            String(t.notes ?? ""),
            String(t.created_at),
          ],
        });
      }
    }

    if (stmts.length > 0) {
      await dbBatch(stmts, pgClient);
    }
  } catch {
    // Skip lead migration cleanly if bundled file lacks a table.
  } finally {
    src?.close();
  }
}

async function seedIfEmpty(existingPgClient?: PoolClient): Promise<void> {
  const vehCount = await rawCount("vehicles", existingPgClient);
  const catCount = await rawCount("categories", existingPgClient);
  if (vehCount > 0 && catCount > 0) return;

  if (isPostgresEnabled()) {
    const bundledStmts = buildSeedStatementsFromBundledDb();
    if (bundledStmts && bundledStmts.length > 0) {
      await dbBatch(bundledStmts, existingPgClient);
      return;
    }
  }

  const now = new Date().toISOString();
  const stmts: Array<{ sql: string; args: InValue[] }> = [];

  if ((await rawCount("site_settings", existingPgClient)) === 0) {
    stmts.push({
      sql: "INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT (key) DO NOTHING",
      args: ["main", JSON.stringify(DEFAULT_SITE_SETTINGS), now],
    });
  }

  if ((await rawCount("hero_banners", existingPgClient)) === 0) {
    for (const b of SEED_HERO_BANNERS) {
      stmts.push({
        sql: `INSERT INTO hero_banners (
          title, subtitle, vehicle_name, badge_text, image_url,
          primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
          sort_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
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
          b.isActive ? 1 : 0,
        ],
      });
    }
  }

  if (catCount === 0) {
    for (const c of SEED_CATEGORIES) {
      stmts.push({
        sql: `INSERT INTO categories (slug, name, tagline, description, image_url, sort_order, is_active)
              VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (slug) DO NOTHING`,
        args: [
          c.slug,
          c.name,
          c.tagline,
          c.description,
          c.imageUrl,
          c.sortOrder,
          c.isActive ? 1 : 0,
        ],
      });
    }
  }

  if (vehCount === 0) {
    for (const v of SEED_VEHICLES) {
      stmts.push({
        sql: `INSERT INTO vehicles (
          slug, name, category_slug, tagline, starting_price, price_display,
          fuel_types, transmissions, seating_capacity, mileage_or_range,
          engine_spec, power_spec, torque_spec, safety_note, primary_image,
          exterior_images, interior_images, colors, variants,
          safety_features, interior_features, tech_features, brochure_url,
          labels, popularity_score, is_active, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (slug) DO NOTHING`,
        args: [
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
          now,
        ],
      });
    }
  }

  if ((await rawCount("offers", existingPgClient)) === 0) {
    for (const o of SEED_OFFERS) {
      stmts.push({
        sql: `INSERT INTO offers (
          title, offer_type, vehicle_slug, vehicle_name, image_url,
          offer_amount, description, valid_until, terms, is_active, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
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
          now,
        ],
      });
    }
  }

  if ((await rawCount("locations", existingPgClient)) === 0) {
    for (const l of SEED_LOCATIONS) {
      stmts.push({
        sql: `INSERT INTO locations (
          name, type, address, city, pincode, phone, whatsapp,
          business_hours, map_embed_url, directions_url, is_primary, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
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
          l.isActive ? 1 : 0,
        ],
      });
    }
  }

  if ((await rawCount("testimonials", existingPgClient)) === 0) {
    for (const t of SEED_TESTIMONIALS) {
      stmts.push({
        sql: `INSERT INTO testimonials (
          customer_name, location, vehicle_purchased, review, rating, is_approved, is_active, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          t.customerName,
          t.location,
          t.vehiclePurchased,
          t.review,
          t.rating,
          t.isApproved ? 1 : 0,
          t.isActive ? 1 : 0,
          now,
        ],
      });
    }
  }

  await dbBatch(stmts, existingPgClient);
}

// --- Mappers ---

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
    isActive: Boolean(Number(row.is_active)),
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
    isActive: Boolean(Number(row.is_active)),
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
    isActive: Boolean(Number(row.is_active)),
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
    isActive: Boolean(Number(row.is_active)),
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
    isPrimary: Boolean(Number(row.is_primary)),
    isActive: Boolean(Number(row.is_active)),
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
    isApproved: Boolean(Number(row.is_approved)),
    isActive: Boolean(Number(row.is_active)),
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
    consent: Boolean(Number(row.consent)),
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

export async function getSiteSettings(): Promise<SiteSettings> {
  const row = await dbGet("SELECT value FROM site_settings WHERE key = 'main'");
  return row ? { ...DEFAULT_SITE_SETTINGS, ...parseJSON(row.value, {}) } : DEFAULT_SITE_SETTINGS;
}

export async function updateSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  const now = new Date().toISOString();
  await dbRun(
    `INSERT INTO site_settings (key, value, updated_at) VALUES ('main', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [JSON.stringify(settings), now]
  );
  return getSiteSettings();
}

export async function getHeroBanners(includeInactive = false): Promise<HeroBanner[]> {
  const sql = includeInactive
    ? "SELECT * FROM hero_banners ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM hero_banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC";
  return (await dbAll(sql)).map(mapHeroBanner);
}

export async function saveHeroBanner(
  banner: Omit<HeroBanner, "id"> & { id?: number }
): Promise<HeroBanner> {
  if (banner.id) {
    await dbRun(
      `UPDATE hero_banners SET
        title = ?, subtitle = ?, vehicle_name = ?, badge_text = ?, image_url = ?,
        primary_cta_label = ?, primary_cta_href = ?, secondary_cta_label = ?, secondary_cta_href = ?,
        sort_order = ?, is_active = ?
      WHERE id = ?`,
      [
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
        banner.id,
      ]
    );
    const row = await dbGet("SELECT * FROM hero_banners WHERE id = ?", [banner.id]);
    return mapHeroBanner(row!);
  }
  const res = await dbRun(
    `INSERT INTO hero_banners (
      title, subtitle, vehicle_name, badge_text, image_url,
      primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
      sort_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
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
    ]
  );
  const row = await dbGet("SELECT * FROM hero_banners WHERE id = ?", [res.lastInsertRowid]);
  return mapHeroBanner(row!);
}

export async function deleteHeroBanner(id: number): Promise<void> {
  await dbRun("DELETE FROM hero_banners WHERE id = ?", [id]);
}

export async function getCategories(includeInactive = false): Promise<Category[]> {
  const sql = includeInactive
    ? "SELECT * FROM categories ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM categories WHERE is_active = 1 AND EXISTS (SELECT 1 FROM vehicles v WHERE v.category_slug = categories.slug AND v.is_active = 1) ORDER BY sort_order ASC, id ASC";
  return (await dbAll(sql)).map(mapCategory);
}

export async function saveCategory(
  cat: Omit<Category, "id"> & { id?: number }
): Promise<Category> {
  const slug = slugify(cat.slug || cat.name);
  if (cat.id) {
    await dbRun(
      `UPDATE categories SET slug = ?, name = ?, tagline = ?, description = ?, image_url = ?, sort_order = ?, is_active = ?
       WHERE id = ?`,
      [slug, cat.name, cat.tagline, cat.description, cat.imageUrl, cat.sortOrder, cat.isActive ? 1 : 0, cat.id]
    );
    return mapCategory((await dbGet("SELECT * FROM categories WHERE id = ?", [cat.id]))!);
  }
  const res = await dbRun(
    `INSERT INTO categories (slug, name, tagline, description, image_url, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [slug, cat.name, cat.tagline, cat.description, cat.imageUrl, cat.sortOrder, cat.isActive ? 1 : 0]
  );
  return mapCategory((await dbGet("SELECT * FROM categories WHERE id = ?", [res.lastInsertRowid]))!);
}

export async function deleteCategory(id: number): Promise<void> {
  await dbRun("DELETE FROM categories WHERE id = ?", [id]);
}

export async function getVehicles(includeInactive = false): Promise<Vehicle[]> {
  const sql = includeInactive
    ? "SELECT * FROM vehicles ORDER BY popularity_score DESC, id ASC"
    : "SELECT * FROM vehicles WHERE is_active = 1 ORDER BY popularity_score DESC, id ASC";
  return (await dbAll(sql)).map(mapVehicle);
}

export async function getVehicleBySlug(
  slug: string,
  includeInactive = false
): Promise<Vehicle | null> {
  const sql = includeInactive
    ? "SELECT * FROM vehicles WHERE slug = ?"
    : "SELECT * FROM vehicles WHERE slug = ? AND is_active = 1";
  const row = await dbGet(sql, [slug]);
  return row ? mapVehicle(row) : null;
}

export async function saveVehicle(
  v: Omit<Vehicle, "id" | "createdAt" | "updatedAt"> & { id?: number }
): Promise<Vehicle> {
  const now = new Date().toISOString();
  const name = v.name.trim();
  const slug = slugify(v.slug || name);
  if (!name || !slug) {
    throw new Error("Vehicle name and valid URL slug are required.");
  }
  const startingPrice = Math.max(0, Math.round(Number(v.startingPrice) || 0));
  const popularityScore = Math.min(
    100,
    Math.max(0, Math.round(Number(v.popularityScore ?? 50) || 50))
  );
  const primaryImage =
    String(v.primaryImage || "").trim() || "/images/vehicles/scorpio-n.png";
  const normalizedVariants = (Array.isArray(v.variants) ? v.variants : []).map(
    (item) => ({
      ...item,
      exShowroomPrice: Math.max(0, Math.round(Number(item.exShowroomPrice) || 0)),
    })
  );
  if (v.id) {
    await dbRun(
      `UPDATE vehicles SET
        slug = ?, name = ?, category_slug = ?, tagline = ?, starting_price = ?, price_display = ?,
        fuel_types = ?, transmissions = ?, seating_capacity = ?, mileage_or_range = ?,
        engine_spec = ?, power_spec = ?, torque_spec = ?, safety_note = ?, primary_image = ?,
        exterior_images = ?, interior_images = ?, colors = ?, variants = ?,
        safety_features = ?, interior_features = ?, tech_features = ?, brochure_url = ?,
        labels = ?, popularity_score = ?, is_active = ?, updated_at = ?
      WHERE id = ?`,
      [
        slug,
        name,
        v.categorySlug,
        v.tagline,
        startingPrice,
        v.priceDisplay,
        JSON.stringify(v.fuelTypes),
        JSON.stringify(v.transmissions),
        v.seatingCapacity,
        v.mileageOrRange,
        v.engineSpec,
        v.powerSpec,
        v.torqueSpec,
        v.safetyNote,
        primaryImage,
        JSON.stringify(v.exteriorImages),
        JSON.stringify(v.interiorImages),
        JSON.stringify(v.colors),
        JSON.stringify(normalizedVariants),
        JSON.stringify(v.safetyFeatures),
        JSON.stringify(v.interiorFeatures),
        JSON.stringify(v.techFeatures),
        v.brochureUrl || `/api/vehicles/${slug}/brochure`,
        JSON.stringify(v.labels),
        popularityScore,
        v.isActive ? 1 : 0,
        now,
        v.id,
      ]
    );
    return mapVehicle((await dbGet("SELECT * FROM vehicles WHERE id = ?", [v.id]))!);
  }
  const res = await dbRun(
    `INSERT INTO vehicles (
      slug, name, category_slug, tagline, starting_price, price_display,
      fuel_types, transmissions, seating_capacity, mileage_or_range,
      engine_spec, power_spec, torque_spec, safety_note, primary_image,
      exterior_images, interior_images, colors, variants,
      safety_features, interior_features, tech_features, brochure_url,
      labels, popularity_score, is_active, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      name,
      v.categorySlug,
      v.tagline,
      startingPrice,
      v.priceDisplay,
      JSON.stringify(v.fuelTypes),
      JSON.stringify(v.transmissions),
      v.seatingCapacity,
      v.mileageOrRange,
      v.engineSpec,
      v.powerSpec,
      v.torqueSpec,
      v.safetyNote,
      primaryImage,
      JSON.stringify(v.exteriorImages),
      JSON.stringify(v.interiorImages),
      JSON.stringify(v.colors),
      JSON.stringify(normalizedVariants),
      JSON.stringify(v.safetyFeatures),
      JSON.stringify(v.interiorFeatures),
      JSON.stringify(v.techFeatures),
      v.brochureUrl || `/api/vehicles/${slug}/brochure`,
      JSON.stringify(v.labels),
      popularityScore,
      v.isActive ? 1 : 0,
      now,
      now,
    ]
  );
  return mapVehicle((await dbGet("SELECT * FROM vehicles WHERE id = ?", [res.lastInsertRowid]))!);
}

export async function deleteVehicle(id: number): Promise<void> {
  await dbRun("DELETE FROM vehicles WHERE id = ?", [id]);
}

export async function getOffers(includeExpiredAndInactive = false): Promise<Offer[]> {
  if (includeExpiredAndInactive) {
    return (await dbAll("SELECT * FROM offers ORDER BY valid_until DESC, id DESC")).map(mapOffer);
  }
  const today = todayISODate();
  return (
    await dbAll(
      "SELECT * FROM offers WHERE is_active = 1 AND valid_until >= ? ORDER BY valid_until ASC, id DESC",
      [today]
    )
  ).map(mapOffer);
}

export async function saveOffer(
  offer: Omit<Offer, "id" | "createdAt"> & { id?: number }
): Promise<Offer> {
  const now = new Date().toISOString();
  if (offer.id) {
    await dbRun(
      `UPDATE offers SET
        title = ?, offer_type = ?, vehicle_slug = ?, vehicle_name = ?, image_url = ?,
        offer_amount = ?, description = ?, valid_until = ?, terms = ?, is_active = ?
      WHERE id = ?`,
      [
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
        offer.id,
      ]
    );
    return mapOffer((await dbGet("SELECT * FROM offers WHERE id = ?", [offer.id]))!);
  }
  const res = await dbRun(
    `INSERT INTO offers (
      title, offer_type, vehicle_slug, vehicle_name, image_url,
      offer_amount, description, valid_until, terms, is_active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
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
      now,
    ]
  );
  return mapOffer((await dbGet("SELECT * FROM offers WHERE id = ?", [res.lastInsertRowid]))!);
}

export async function deleteOffer(id: number): Promise<void> {
  await dbRun("DELETE FROM offers WHERE id = ?", [id]);
}

export async function getLocations(includeInactive = false): Promise<DealershipLocation[]> {
  const sql = includeInactive
    ? "SELECT * FROM locations ORDER BY is_primary DESC, id ASC"
    : "SELECT * FROM locations WHERE is_active = 1 ORDER BY is_primary DESC, id ASC";
  return (await dbAll(sql)).map(mapLocation);
}

export async function saveLocation(
  loc: Omit<DealershipLocation, "id"> & { id?: number }
): Promise<DealershipLocation> {
  if (loc.id) {
    await dbRun(
      `UPDATE locations SET
        name = ?, type = ?, address = ?, city = ?, pincode = ?, phone = ?, whatsapp = ?,
        business_hours = ?, map_embed_url = ?, directions_url = ?, is_primary = ?, is_active = ?
      WHERE id = ?`,
      [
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
        loc.id,
      ]
    );
    return mapLocation((await dbGet("SELECT * FROM locations WHERE id = ?", [loc.id]))!);
  }
  const res = await dbRun(
    `INSERT INTO locations (
      name, type, address, city, pincode, phone, whatsapp,
      business_hours, map_embed_url, directions_url, is_primary, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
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
    ]
  );
  return mapLocation((await dbGet("SELECT * FROM locations WHERE id = ?", [res.lastInsertRowid]))!);
}

export async function deleteLocation(id: number): Promise<void> {
  await dbRun("DELETE FROM locations WHERE id = ?", [id]);
}

export async function getTestimonials(includeUnapproved = false): Promise<Testimonial[]> {
  const sql = includeUnapproved
    ? "SELECT * FROM testimonials ORDER BY id DESC"
    : "SELECT * FROM testimonials WHERE is_active = 1 AND is_approved = 1 ORDER BY id DESC";
  return (await dbAll(sql)).map(mapTestimonial);
}

export async function saveTestimonial(
  t: Omit<Testimonial, "id" | "createdAt"> & { id?: number }
): Promise<Testimonial> {
  const now = new Date().toISOString();
  if (t.id) {
    await dbRun(
      `UPDATE testimonials SET
        customer_name = ?, location = ?, vehicle_purchased = ?, review = ?,
        rating = ?, is_approved = ?, is_active = ?
      WHERE id = ?`,
      [
        t.customerName,
        t.location,
        t.vehiclePurchased,
        t.review,
        t.rating,
        t.isApproved ? 1 : 0,
        t.isActive ? 1 : 0,
        t.id,
      ]
    );
    return mapTestimonial((await dbGet("SELECT * FROM testimonials WHERE id = ?", [t.id]))!);
  }
  const res = await dbRun(
    `INSERT INTO testimonials (
      customer_name, location, vehicle_purchased, review, rating, is_approved, is_active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      t.customerName,
      t.location,
      t.vehiclePurchased,
      t.review,
      t.rating,
      t.isApproved ? 1 : 0,
      t.isActive ? 1 : 0,
      now,
    ]
  );
  return mapTestimonial((await dbGet("SELECT * FROM testimonials WHERE id = ?", [res.lastInsertRowid]))!);
}

export async function deleteTestimonial(id: number): Promise<void> {
  await dbRun("DELETE FROM testimonials WHERE id = ?", [id]);
}

export async function getTestDriveBookings(): Promise<TestDriveBooking[]> {
  return (await dbAll("SELECT * FROM test_drive_bookings ORDER BY id DESC")).map(mapTestDrive);
}

export async function createTestDriveBooking(
  data: Omit<TestDriveBooking, "id" | "status" | "notes" | "createdAt">
): Promise<TestDriveBooking> {
  const now = new Date().toISOString();
  const res = await dbRun(
    `INSERT INTO test_drive_bookings (
      full_name, mobile, email, category_slug, vehicle_name, preferred_showroom,
      preferred_date, preferred_time, city, consent, status, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', '', ?)`,
    [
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
      now,
    ]
  );
  return mapTestDrive(
    (await dbGet("SELECT * FROM test_drive_bookings WHERE id = ?", [res.lastInsertRowid]))!
  );
}

export async function updateTestDriveStatus(
  id: number,
  status: TestDriveBooking["status"],
  notes?: string
): Promise<void> {
  if (notes !== undefined) {
    await dbRun("UPDATE test_drive_bookings SET status = ?, notes = ? WHERE id = ?", [
      status,
      notes,
      id,
    ]);
  } else {
    await dbRun("UPDATE test_drive_bookings SET status = ? WHERE id = ?", [status, id]);
  }
}

export async function getServiceBookings(): Promise<ServiceBooking[]> {
  return (await dbAll("SELECT * FROM service_bookings ORDER BY id DESC")).map(mapServiceBooking);
}

export async function createServiceBooking(
  data: Omit<ServiceBooking, "id" | "status" | "createdAt">
): Promise<ServiceBooking> {
  const now = new Date().toISOString();
  const res = await dbRun(
    `INSERT INTO service_bookings (
      customer_name, mobile, vehicle_model, registration_number, service_type,
      preferred_centre, preferred_date, comments, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`,
    [
      data.customerName,
      data.mobile,
      data.vehicleModel,
      data.registrationNumber,
      data.serviceType,
      data.preferredCentre,
      data.preferredDate,
      data.comments,
      now,
    ]
  );
  return mapServiceBooking(
    (await dbGet("SELECT * FROM service_bookings WHERE id = ?", [res.lastInsertRowid]))!
  );
}

export async function updateServiceStatus(
  id: number,
  status: ServiceBooking["status"]
): Promise<void> {
  await dbRun("UPDATE service_bookings SET status = ? WHERE id = ?", [status, id]);
}

export async function getEnquiries(): Promise<Enquiry[]> {
  return (await dbAll("SELECT * FROM enquiries ORDER BY id DESC")).map(mapEnquiry);
}

function toNullableSafeInt(val: number | null | undefined): number | null {
  if (val === null || val === undefined) return null;
  const n = Math.round(Number(val));
  if (!Number.isFinite(n) || n < 0 || n > 2147483647) return null;
  return n;
}

export async function createEnquiry(
  data: Omit<Enquiry, "id" | "status" | "createdAt">
): Promise<Enquiry> {
  const now = new Date().toISOString();
  const res = await dbRun(
    `INSERT INTO enquiries (
      enquiry_type, full_name, mobile, email, vehicle_name, offer_title,
      loan_amount, tenure_months, down_payment, city, message, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)`,
    [
      data.enquiryType,
      data.fullName,
      data.mobile,
      data.email,
      data.vehicleName,
      data.offerTitle,
      toNullableSafeInt(data.loanAmount),
      toNullableSafeInt(data.tenureMonths),
      toNullableSafeInt(data.downPayment),
      data.city,
      data.message,
      now,
    ]
  );
  return mapEnquiry((await dbGet("SELECT * FROM enquiries WHERE id = ?", [res.lastInsertRowid]))!);
}

export async function updateEnquiryStatus(id: number, status: Enquiry["status"]): Promise<void> {
  await dbRun("UPDATE enquiries SET status = ? WHERE id = ?", [status, id]);
}
