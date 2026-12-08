import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BUNDLED_DATA_DIR = path.join(process.cwd(), "data");
const BUNDLED_DB_PATH = path.join(BUNDLED_DATA_DIR, "mgb-mobiles.db");
const TMP_DB_PATH = path.join(os.tmpdir(), "mgb-mobiles.db");

const BUNDLED_UPLOAD_DIR = path.join(BUNDLED_DATA_DIR, "uploads");
const TMP_UPLOAD_DIR = path.join(os.tmpdir(), "mgb-uploads");

function isDirectoryWritable(dirPath: string): boolean {
  try {
    fs.mkdirSync(dirPath, { recursive: true });
    const probe = path.join(dirPath, `.write-probe-${process.pid}-${Date.now()}`);
    fs.writeFileSync(probe, "");
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

/**
 * Uses local `data/mgb-mobiles.db` when writable (local dev/VPS), and copies
 * the bundled database to the OS temp directory on read-only serverless hosts
 * such as Vercel so enquiries, admin actions, and reads succeed without EROFS.
 */
export function resolveDbPath(): string {
  if (!process.env.VERCEL && isDirectoryWritable(BUNDLED_DATA_DIR)) {
    return BUNDLED_DB_PATH;
  }
  if (!fs.existsSync(TMP_DB_PATH)) {
    fs.mkdirSync(path.dirname(TMP_DB_PATH), { recursive: true });
    if (fs.existsSync(BUNDLED_DB_PATH)) {
      fs.copyFileSync(BUNDLED_DB_PATH, TMP_DB_PATH);
    }
  }
  return TMP_DB_PATH;
}

/** Returns a writable directory for uploaded vehicle photos and hero banners. */
export function getWritableUploadDir(): string {
  if (!process.env.VERCEL && isDirectoryWritable(BUNDLED_UPLOAD_DIR)) {
    return BUNDLED_UPLOAD_DIR;
  }
  fs.mkdirSync(TMP_UPLOAD_DIR, { recursive: true });
  return TMP_UPLOAD_DIR;
}

/** Looks up an uploaded file in writable storage first, then bundled assets. */
export function findUploadedFile(filename: string): string | null {
  const safeName = path.basename(filename);
  const tmpPath = path.join(TMP_UPLOAD_DIR, safeName);
  if (fs.existsSync(/*turbopackIgnore: true*/ tmpPath)) {
    return tmpPath;
  }
  const bundledPath = path.join(process.cwd(), "data", "uploads", safeName);
  if (fs.existsSync(bundledPath)) {
    return bundledPath;
  }
  return null;
}
