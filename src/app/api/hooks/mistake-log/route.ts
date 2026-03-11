import { NextRequest, NextResponse } from "next/server";
import { addLesson } from "@/lib/db";
import { broadcast } from "@/lib/ws";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id, agent, category, description, lesson, severity } = body;

    if (!agent || !category || !description || !lesson) {
      return NextResponse.json(
        { error: "Missing required fields: agent, category, description, lesson" },
        { status: 400 }
      );
    }

    const lessonRecord = addLesson({
      sessionId: session_id || null,
      agent,
      category,
      description,
      lesson,
      severity,
    });

    broadcast({ type: "lesson:new", lesson: lessonRecord });

    return NextResponse.json({ ok: true, lesson: lessonRecord });
  } catch (error) {
    console.error("[Hook] lesson-log error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
