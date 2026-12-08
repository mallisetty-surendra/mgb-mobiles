import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { updateSiteSettings } from "@/lib/db";
import type { SiteSettings } from "@/lib/types";

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as SiteSettings;
  const updated = await updateSiteSettings(body);
  revalidatePath("/", "layout");
  return NextResponse.json({ settings: updated });
}
