import { NextRequest, NextResponse } from "next/server";
import {
  deleteTaskBoardCard,
  getTaskBoardCards,
  resetTaskBoardCards,
  updateTaskBoardOrder,
  upsertTaskBoardCard,
} from "@/lib/db";

export async function GET() {
  try {
    return NextResponse.json(getTaskBoardCards());
  } catch (error) {
    console.error("[API] task-board GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const card = upsertTaskBoardCard(body);
    return NextResponse.json(card);
  } catch (error) {
    console.error("[API] task-board POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    if (Array.isArray(body.cards)) {
      updateTaskBoardOrder(body.cards);
      return NextResponse.json({ ok: true });
    }

    const card = upsertTaskBoardCard(body);
    return NextResponse.json(card);
  } catch (error) {
    console.error("[API] task-board PATCH error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reset = searchParams.get("reset");
    const id = searchParams.get("id");

    if (reset === "1") {
      return NextResponse.json(resetTaskBoardCards());
    }

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const deleted = deleteTaskBoardCard(id);
    return NextResponse.json({ ok: deleted });
  } catch (error) {
    console.error("[API] task-board DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
