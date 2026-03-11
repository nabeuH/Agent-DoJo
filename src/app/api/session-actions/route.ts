import { execFile } from "child_process";
import { promisify } from "util";
import { NextRequest, NextResponse } from "next/server";

const execFileAsync = promisify(execFile);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, target } = body as { action?: string; target?: string };

    if (!action || !target) {
      return NextResponse.json({ error: "Missing action or target" }, { status: 400 });
    }

    if (!["open-directory", "open-log"].includes(action)) {
      return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
    }

    await execFileAsync("open", [target]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[API] session-actions POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
