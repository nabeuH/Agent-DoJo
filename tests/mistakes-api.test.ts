import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { NextRequest } from "next/server";

const originalCwd = process.cwd();
const testDir = fs.mkdtempSync(path.join(os.tmpdir(), "dashboard-lessons-api-"));

let routeModule: typeof import("@/app/api/lessons/route");
let dbModule: typeof import("@/lib/db");

beforeAll(async () => {
  process.chdir(testDir);
  vi.resetModules();
  routeModule = await import("@/app/api/lessons/route");
  dbModule = await import("@/lib/db");
});

afterAll(() => {
  process.chdir(originalCwd);
  fs.rmSync(testDir, { recursive: true, force: true });
});

describe("lessons API", () => {
  it("deletes a single lesson by id", async () => {
    const created = dbModule.addLesson({
      agent: "backend",
      category: "bug",
      description: "Delete this lesson",
      lesson: "Delete it from the database",
      severity: "medium",
    });

    const response = await routeModule.DELETE(
      new NextRequest(`http://localhost:3000/api/lessons?id=${created.id}`, {
        method: "DELETE",
      })
    );

    expect(response.status).toBe(200);

    const body = await response.json() as { ok: boolean; lesson: { id: number } };
    expect(body.ok).toBe(true);
    expect(body.lesson.id).toBe(created.id);
    expect(dbModule.getLessonById(created.id)).toBeNull();
  });

  it("returns 404 when deleting a missing lesson", async () => {
    const response = await routeModule.DELETE(
      new NextRequest("http://localhost:3000/api/lessons?id=999999", {
        method: "DELETE",
      })
    );

    expect(response.status).toBe(404);
  });

  it("creates a lesson with prompt and response fields", async () => {
    const created = dbModule.addLesson({
      agent: "frontend",
      category: "style",
      description: "Wrong color used",
      lesson: "Use the design system colors",
      severity: "low",
      prompt: "Make the button blue",
      response: "Here is a button with color #0000ff",
    });

    expect(created.prompt).toBe("Make the button blue");
    expect(created.response).toBe("Here is a button with color #0000ff");

    const fetched = dbModule.getLessonById(created.id);
    expect(fetched).not.toBeNull();
    expect(fetched!.prompt).toBe("Make the button blue");
    expect(fetched!.response).toBe("Here is a button with color #0000ff");
  });

  it("creates a lesson without prompt and response", async () => {
    const created = dbModule.addLesson({
      agent: "backend",
      category: "bug",
      description: "No context lesson",
      lesson: "Always provide context",
      severity: "medium",
    });

    expect(created.prompt).toBeNull();
    expect(created.response).toBeNull();
  });
});
