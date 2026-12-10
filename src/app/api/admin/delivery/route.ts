import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mutateDB } from "@/lib/db";
import type { DeliveryConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  await mutateDB((db) => {
    const d: DeliveryConfig = db.delivery;
    if (body.localPins !== undefined) d.localPins = body.localPins;
    if (body.localCharge !== undefined) d.localCharge = Number(body.localCharge) || 0;
    if (body.localFreeAbove !== undefined) d.localFreeAbove = Number(body.localFreeAbove) || 0;
    if (body.nationalCharge !== undefined) d.nationalCharge = Number(body.nationalCharge) || 0;
    if (body.nationalFreeAbove !== undefined) d.nationalFreeAbove = Number(body.nationalFreeAbove) || 0;
    if (body.nationalDays !== undefined) d.nationalDays = String(body.nationalDays);
    if (body.codEnabled !== undefined) d.codEnabled = Boolean(body.codEnabled);
    if (body.codCharge !== undefined) d.codCharge = Number(body.codCharge) || 0;
    if (body.panIndiaEnabled !== undefined) d.panIndiaEnabled = Boolean(body.panIndiaEnabled);
    if (body.cutoffNote !== undefined) d.cutoffNote = String(body.cutoffNote);
  });
  return NextResponse.json({ ok: true });
}
