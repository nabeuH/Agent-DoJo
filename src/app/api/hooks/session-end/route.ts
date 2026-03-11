import { NextRequest, NextResponse } from "next/server";
import { endSession } from "@/lib/db";
import { broadcast } from "@/lib/ws";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id } = body;

    if (!session_id) {
      return NextResponse.json(
        { error: "Missing session_id" },
        { status: 400 }
      );
    }

    const endTime = new Date().toISOString();
    const closed = endSession(session_id, endTime);

    // Only broadcast if the session was actually closed (existed and was updated)
    if (closed) {
      broadcast({ type: "session:end", sessionId: session_id });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[Hook] session-end error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
