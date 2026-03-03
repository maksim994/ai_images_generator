import { NextResponse } from "next/server";
import { IMPERSONATE_COOKIE } from "@/lib/session";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(IMPERSONATE_COOKIE);

  return response;
}
