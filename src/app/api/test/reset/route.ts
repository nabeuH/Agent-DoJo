import { NextResponse } from "next/server";
import { resetAllData } from "@/lib/db";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Unavailable in production" }, { status: 404 });
  }

  try {
    resetAllData();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[API] test/reset POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
