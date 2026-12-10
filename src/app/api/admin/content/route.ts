import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mutateDB } from "@/lib/db";
import type { SiteContent } from "@/lib/types";

export const dynamic = "force-dynamic";

const allowed: (keyof SiteContent)[] = [
  "heroEyebrow",
  "heroTitle",
  "heroTagline",
  "heroSubtitle",
  "statementTitle",
  "statementBody",
  "brandStoryTitle",
  "brandStoryBody",
  "brandStoryNote",
  "aboutIntro",
  "aboutBody",
  "whatsapp",
  "phone",
  "email",
  "instagramUrl",
  "instagramHandle",
  "city",
  "supportHours",
  "announcement",
  "faqs",
  "policies",
];

export async function PUT(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  await mutateDB((db) => {
    allowed.forEach((key) => {
      if (body[key] !== undefined) {
        Object.assign(db.content, { [key]: body[key] });
      }
    });
  });
  return NextResponse.json({ ok: true });
}
