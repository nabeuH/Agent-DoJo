import { NextRequest, NextResponse } from "next/server";
import {
  addLesson,
  getLessons,
  getLessonStats,
  clearAllLessons,
  deleteLesson,
  markLessonApplied,
  markLessonResolved,
  setLessonApplied,
} from "@/lib/db";
import { broadcast } from "@/lib/ws";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

const KNOWN_AGENTS = new Set(["orchestrator", "architect", "backend", "frontend", "reviewer", "tester"]);
const LESSONS_DIR = path.join(os.homedir(), "Agents", "lessons");
const SYNC_SCRIPT = path.join(os.homedir(), "Agents", "scripts", "sync_agents.py");
const LESSON_SYNC_ENABLED = process.env.DISABLE_LESSON_SYNC !== "1";

function syncLessonToFile(lesson: {
  agent: string;
  severity: string;
  description: string;
  lesson: string;
  timestamp: string;
}) {
  if (!LESSON_SYNC_ENABLED) {
    return;
  }

  try {
    const agentLower = lesson.agent.toLowerCase();
    const filename = KNOWN_AGENTS.has(agentLower) ? `${agentLower}.md` : "global.md";
    const lessonFile = path.join(LESSONS_DIR, filename);

    if (!fs.existsSync(lessonFile)) {
      console.warn(`[auto-sync] Lesson file not found: ${lessonFile}, skipping`);
      return;
    }

    // Format the date
    let dateStr: string;
    try {
      const dt = new Date(lesson.timestamp);
      dateStr = dt.toISOString().split("T")[0];
    } catch {
      dateStr = "unknown";
    }

    const entry = `\n- **[${lesson.severity.toUpperCase()}]** (${dateStr}) ${lesson.description}\n  - Lesson: ${lesson.lesson}\n`;

    const content = fs.readFileSync(lessonFile, "utf-8");

    // Find the appropriate category section header or append at end
    const category = "General";
    const sectionHeader = `## ${category}`;
    let newContent: string;

    if (content.includes(sectionHeader)) {
      const idx = content.indexOf(sectionHeader) + sectionHeader.length;
      const newlineIdx = content.indexOf("\n", idx);
      newContent = content.slice(0, newlineIdx + 1) + entry + content.slice(newlineIdx + 1);
    } else {
      newContent = content.trimEnd() + `\n\n## ${category}\n${entry}`;
    }

    fs.writeFileSync(lessonFile, newContent);
    console.log(`[auto-sync] Wrote lesson to ${lessonFile}`);

    // Fire-and-forget: run sync script
    if (fs.existsSync(SYNC_SCRIPT)) {
      const child = spawn("python3", [SYNC_SCRIPT, "--all"], {
        stdio: "ignore",
        detached: true,
      });
      child.unref();
      console.log("[auto-sync] Spawned sync_agents.py --all");
    }
  } catch (error) {
    console.error("[auto-sync] Error syncing lesson to file:", error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agent = searchParams.get("agent") || undefined;
    const category = searchParams.get("category") || undefined;
    const severity = searchParams.get("severity") || undefined;
    const resolvedParam = searchParams.get("resolved");
    const resolved = resolvedParam !== null ? Number(resolvedParam) : undefined;
    const appliedParam = searchParams.get("applied");
    const applied = appliedParam !== null ? Number(appliedParam) : undefined;

    const lessons = getLessons({ agent, category, severity, resolved, applied });
    const stats = getLessonStats();

    return NextResponse.json({ lessons, stats });
  } catch (error) {
    console.error("[API] lessons GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, agent, category, description, lesson, severity, prompt, response } = body;

    if (!agent || !category || !description || !lesson) {
      return NextResponse.json(
        { error: "Missing required fields: agent, category, description, lesson" },
        { status: 400 }
      );
    }

    const lessonRecord = addLesson({
      sessionId: sessionId || null,
      agent,
      category,
      description,
      lesson,
      severity,
      prompt: prompt || null,
      response: response || null,
    });

    broadcast({ type: "lesson:new", lesson: lessonRecord });

    // Auto-sync: write to lesson file and trigger sync
    syncLessonToFile({
      agent,
      severity: severity || "medium",
      description,
      lesson,
      timestamp: lessonRecord.timestamp,
    });

    return NextResponse.json({ ok: true, lesson: lessonRecord });
  } catch (error) {
    console.error("[API] lessons POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, applied, resolved } = body;

    if (!id || typeof id !== "number") {
      return NextResponse.json(
        { error: "Missing or invalid id" },
        { status: 400 }
      );
    }

    if (applied !== undefined) {
      const lesson = applied ? markLessonApplied(id) : setLessonApplied(id, 0);
      if (!lesson) {
        return NextResponse.json(
          { error: "Lesson not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, lesson });
    }

    if (resolved !== undefined) {
      const lesson = markLessonResolved(id, resolved ? 1 : 0);
      if (!lesson) {
        return NextResponse.json(
          { error: "Lesson not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, lesson });
    }

    return NextResponse.json(
      { error: "No valid update fields provided" },
      { status: 400 }
    );
  } catch (error) {
    console.error("[API] lessons PATCH error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("id");

    if (idParam !== null) {
      const id = Number(idParam);
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json(
          { error: "Invalid lesson id" },
          { status: 400 }
        );
      }

      const lesson = deleteLesson(id);
      if (!lesson) {
        return NextResponse.json(
          { error: "Lesson not found" },
          { status: 404 }
        );
      }

      broadcast({ type: "lesson:deleted", lessonId: id });
      return NextResponse.json({ ok: true, lesson });
    }

    const count = clearAllLessons();
    broadcast({ type: "lessons:cleared" as never });
    return NextResponse.json({ ok: true, deleted: count });
  } catch (error) {
    console.error("[API] lessons DELETE error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
