import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteCategory, saveCategory } from "@/lib/db";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  const category = await saveCategory({
    slug: String(b.slug || ""),
    name: String(b.name || "").trim(),
    tagline: String(b.tagline || ""),
    description: String(b.description || ""),
    imageUrl: String(b.imageUrl || "/images/banners/xuv700-hero.webp"),
    sortOrder: Number(b.sortOrder ?? 10),
    isActive: b.isActive === undefined ? true : Boolean(b.isActive),
  });
  revalidatePath("/", "layout");
  revalidatePath("/vehicles");
  return NextResponse.json({ category }, { status: 201 });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = (await req.json()) as Record<string, unknown>;
  if (!b.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const category = await saveCategory({
    id: Number(b.id),
    slug: String(b.slug || ""),
    name: String(b.name || "").trim(),
    tagline: String(b.tagline || ""),
    description: String(b.description || ""),
    imageUrl: String(b.imageUrl || "/images/banners/xuv700-hero.webp"),
    sortOrder: Number(b.sortOrder ?? 10),
    isActive: Boolean(b.isActive),
  });
  revalidatePath("/", "layout");
  revalidatePath("/vehicles");
  return NextResponse.json({ category });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteCategory(id);
  revalidatePath("/", "layout");
  revalidatePath("/vehicles");
  return NextResponse.json({ ok: true });
}
