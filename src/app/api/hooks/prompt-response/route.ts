import { NextRequest, NextResponse } from "next/server";
import { updatePromptResponse, updateLatestPromptResponse } from "@/lib/db";
import { broadcast } from "@/lib/ws";
import { resolveClaudeResponse } from "@/lib/claude";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id, prompt_id } = body;
    const { response } = resolveClaudeResponse(body);

    if (!session_id || !response) {
      return NextResponse.json(
        { error: "Missing session_id or response" },
        { status: 400 }
      );
    }

    let prompt;

    if (prompt_id) {
      // Explicit prompt_id provided — update that specific prompt
      prompt = updatePromptResponse(prompt_id, response);
    } else {
      // No prompt_id — find the most recent unanswered prompt for this session
      prompt = updateLatestPromptResponse(session_id, response);
    }

    if (!prompt) {
      return NextResponse.json(
        { error: "No matching prompt found" },
        { status: 404 }
      );
    }

    broadcast({
      type: "session:prompt-response",
      sessionId: session_id,
      promptId: prompt.id,
      response,
    });

    return NextResponse.json({ ok: true, prompt });
  } catch (error) {
    console.error("[Hook] prompt-response error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
