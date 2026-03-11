import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { deleteSavedView, getSavedViews, upsertSavedView } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope") || "dashboard";
    return NextResponse.json(getSavedViews(scope));
  } catch (error) {
    console.error("[API] saved-views GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const view = upsertSavedView({
      id: body.id || `view-${randomUUID()}`,
      name: body.name,
      scope: body.scope || "dashboard",
      filters: body.filters || {},
    });
    return NextResponse.json(view);
  } catch (error) {
    console.error("[API] saved-views POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    return NextResponse.json({ ok: deleteSavedView(id) });
  } catch (error) {
    console.error("[API] saved-views DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
