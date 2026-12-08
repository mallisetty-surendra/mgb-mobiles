import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { findUploadedFile, getWritableUploadDir } from "@/lib/storage";
const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
};
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB per image

function sanitizeBaseName(name: string): string {
  return (
    name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "vehicle-photo"
  );
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const files = formData
      .getAll("files")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No image files were provided." },
        { status: 400 }
      );
    }

    const uploadDir = getWritableUploadDir();
    fs.mkdirSync(uploadDir, { recursive: true });
    const uploadedUrls: string[] = [];

    for (const file of files) {
      const extFromMime = ALLOWED_TYPES[file.type.toLowerCase()];
      const rawExt = path.extname(file.name).toLowerCase().replace(".", "");
      const ext =
        extFromMime ||
        (["png", "jpg", "jpeg", "webp"].includes(rawExt)
          ? rawExt === "jpeg"
            ? "jpg"
            : rawExt
          : "");

      if (!ext) {
        return NextResponse.json(
          { error: `Unsupported image type for ${file.name}. Use PNG, JPG, or WEBP.` },
          { status: 400 }
        );
      }

      if (file.size > MAX_BYTES) {
        return NextResponse.json(
          { error: `${file.name} exceeds the 10 MB file size limit.` },
          { status: 400 }
        );
      }

      const base = sanitizeBaseName(file.name);
      const uniqueName = `${base}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}.${ext}`;
      const destPath = path.join(uploadDir, uniqueName);
      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(destPath, buffer);
      uploadedUrls.push(`/api/uploads/${uniqueName}`);
    }

    return NextResponse.json({ urls: uploadedUrls }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to upload vehicle photo(s)." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url") || "";
  const prefix = "/api/uploads/";
  if (!url.startsWith(prefix)) {
    return NextResponse.json({ ok: true });
  }

  const filename = path.basename(url);
  const fullPath = findUploadedFile(filename);
  if (fullPath) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Ignore read-only bundled asset deletion errors on serverless hosts
    }
  }
  return NextResponse.json({ ok: true });
}
