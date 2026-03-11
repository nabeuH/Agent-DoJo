import { NextRequest, NextResponse } from "next/server";
import { getPromptNearTimestamp } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;
    const { searchParams } = new URL(request.url);
    const timestamp = searchParams.get("timestamp");

    if (!timestamp) {
      return NextResponse.json(
        { error: "timestamp query parameter is required" },
        { status: 400 }
      );
    }

    const prompt = getPromptNearTimestamp(sessionId, timestamp);

    return NextResponse.json({ prompt });
  } catch (error) {
    console.error("[API] nearest prompt error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
