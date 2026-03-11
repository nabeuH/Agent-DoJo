import { NextRequest, NextResponse } from "next/server";
import { getSessions } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;
    const cliType = searchParams.get("cliType");
    const hasLessons = searchParams.get("hasLessons") === "1" ? true : undefined;
    const staleOnly = searchParams.get("stale") === "1";
    const awaitingResponseOnly = searchParams.get("awaitingResponse") === "1";
    const search = searchParams.get("search") || undefined;
    const sortBy = (searchParams.get("sortBy") as
      | "latestActivity"
      | "projectName"
      | "promptCount"
      | "duration"
      | null) ?? undefined;
    const minPromptCount = searchParams.get("minPromptCount");
    const maxPromptCount = searchParams.get("maxPromptCount");

    const sessions = getSessions({
      status,
      cliType: cliType === "claude" || cliType === "codex" ? cliType : undefined,
      hasLessons,
      staleOnly,
      awaitingResponseOnly,
      search,
      sortBy,
      minPromptCount: minPromptCount ? Number(minPromptCount) : undefined,
      maxPromptCount: maxPromptCount ? Number(maxPromptCount) : undefined,
    });
    return NextResponse.json(sessions);
  } catch (error) {
    console.error("[API] sessions error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
