import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Har 5 minute me ek light query -> Neon warm rehta hai
export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, at: new Date().toISOString() });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}