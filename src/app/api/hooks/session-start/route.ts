import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { createSession } from "@/lib/db";
import { broadcast } from "@/lib/ws";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id, cwd, transcript_path } = body;

    if (!session_id || !cwd) {
      return NextResponse.json(
        { error: "Missing session_id or cwd" },
        { status: 400 }
      );
    }

    const projectName = path.basename(cwd);
    const startTime = new Date().toISOString();
    const { session, created } = createSession(
      session_id,
      cwd,
      projectName,
      startTime,
      "claude",
      typeof transcript_path === "string" ? transcript_path : null
    );

    // Only broadcast if this is a genuinely new session, not a duplicate hook fire
    if (created) {
      broadcast({ type: "session:start", session });
    }

    return NextResponse.json({ ok: true, session });
  } catch (error) {
    console.error("[Hook] session-start error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
