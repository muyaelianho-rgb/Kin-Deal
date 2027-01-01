import { NextResponse } from "next/server";
import { recentEvents } from "@/lib/security/audit";
import { requireUser } from "@/lib/security/guard";

export async function GET(request: Request) {
  const auth = await requireUser(request, { csrf: false, admin: true });
  if ("response" in auth) return auth.response;
  const events = await recentEvents();
  return NextResponse.json({ events }, { headers: { "cache-control": "private, no-store" } });
}
