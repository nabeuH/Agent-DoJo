import { NextResponse } from "next/server";
import { syncWorkflowSnapshotsFromDisk } from "@/lib/workflow";

export async function GET() {
  try {
    return NextResponse.json(syncWorkflowSnapshotsFromDisk());
  } catch (error) {
    console.error("[API] workflow-snapshots GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
