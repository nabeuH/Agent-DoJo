import { NextRequest, NextResponse } from "next/server";
import { addPrompt, getPromptCount } from "@/lib/db";
import { broadcast } from "@/lib/ws";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id, user_prompt } = body;

    if (!session_id || !user_prompt) {
      return NextResponse.json(
        { error: "Missing session_id or user_prompt" },
        { status: 400 }
      );
    }

    const timestamp = new Date().toISOString();
    const prompt = addPrompt(session_id, user_prompt, timestamp);
    const promptCount = getPromptCount(session_id);

    broadcast({ type: "session:prompt", sessionId: session_id, prompt, promptCount });

    return NextResponse.json({ ok: true, prompt });
  } catch (error) {
    console.error("[Hook] prompt-submit error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
