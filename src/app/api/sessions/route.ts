import { NextRequest, NextResponse } from "next/server";
import { getAllSessions } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;

    const sessions = getAllSessions(status);
    return NextResponse.json(sessions);
  } catch (error) {
    console.error("[API] sessions error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
