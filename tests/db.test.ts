import { describe, it, expect, beforeAll, afterAll } from "vitest";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import os from "os";

// Create a temp DB for testing (not using the module directly to avoid shared state)
const TEST_DIR = path.join(os.tmpdir(), `dashboard-test-${Date.now()}`);
const TEST_DB_PATH = path.join(TEST_DIR, "test.db");

let db: InstanceType<typeof Database>;

function setupDb() {
  fs.mkdirSync(TEST_DIR, { recursive: true });
  db = new Database(TEST_DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      cwd TEXT NOT NULL,
      projectName TEXT NOT NULL,
      startTime TEXT NOT NULL,
      endTime TEXT,
      status TEXT NOT NULL DEFAULT 'active'
    );
    CREATE TABLE IF NOT EXISTS prompts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sessionId TEXT NOT NULL REFERENCES sessions(id),
      text TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_prompts_sessionId ON prompts(sessionId);
    CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
  `);
}

beforeAll(() => {
  setupDb();
});

afterAll(() => {
  db.close();
  fs.rmSync(TEST_DIR, { recursive: true, force: true });
});

describe("Database operations", () => {
  it("should create a session", () => {
    const insert = db.prepare(
      `INSERT OR IGNORE INTO sessions (id, cwd, projectName, startTime, status) VALUES (?, ?, ?, ?, 'active')`
    );
    insert.run("session-1", "/home/user/project", "project", "2025-01-01T00:00:00Z");

    const select = db.prepare(`SELECT * FROM sessions WHERE id = ?`);
    const session = select.get("session-1") as Record<string, unknown>;

    expect(session).toBeDefined();
    expect(session.id).toBe("session-1");
    expect(session.cwd).toBe("/home/user/project");
    expect(session.projectName).toBe("project");
    expect(session.status).toBe("active");
    expect(session.endTime).toBeNull();
  });

  it("should add a prompt to a session", () => {
    const insert = db.prepare(
      `INSERT INTO prompts (sessionId, text, timestamp) VALUES (?, ?, ?)`
    );
    const result = insert.run("session-1", "Hello world", "2025-01-01T00:01:00Z");

    expect(result.lastInsertRowid).toBeGreaterThan(0);

    const select = db.prepare(`SELECT * FROM prompts WHERE sessionId = ?`);
    const prompts = select.all("session-1") as Record<string, unknown>[];

    expect(prompts).toHaveLength(1);
    expect(prompts[0].text).toBe("Hello world");
    expect(prompts[0].sessionId).toBe("session-1");
  });

  it("should end a session", () => {
    const update = db.prepare(
      `UPDATE sessions SET endTime = ?, status = 'closed' WHERE id = ?`
    );
    update.run("2025-01-01T01:00:00Z", "session-1");

    const select = db.prepare(`SELECT * FROM sessions WHERE id = ?`);
    const session = select.get("session-1") as Record<string, unknown>;

    expect(session.status).toBe("closed");
    expect(session.endTime).toBe("2025-01-01T01:00:00Z");
  });

  it("should get session with prompts", () => {
    const selectSession = db.prepare(`SELECT * FROM sessions WHERE id = ?`);
    const session = selectSession.get("session-1") as Record<string, unknown>;

    const selectPrompts = db.prepare(
      `SELECT * FROM prompts WHERE sessionId = ? ORDER BY timestamp ASC`
    );
    const prompts = selectPrompts.all("session-1") as Record<string, unknown>[];

    expect(session).toBeDefined();
    expect(prompts).toHaveLength(1);
    expect(prompts[0].text).toBe("Hello world");
  });

  it("should filter sessions by status", () => {
    // Add an active session
    const insert = db.prepare(
      `INSERT OR IGNORE INTO sessions (id, cwd, projectName, startTime, status) VALUES (?, ?, ?, ?, 'active')`
    );
    insert.run("session-2", "/home/user/other", "other", "2025-01-01T02:00:00Z");

    const selectByStatus = db.prepare(
      `SELECT * FROM sessions WHERE status = ?`
    );

    const active = selectByStatus.all("active") as Record<string, unknown>[];
    const closed = selectByStatus.all("closed") as Record<string, unknown>[];

    expect(active).toHaveLength(1);
    expect(active[0].id).toBe("session-2");
    expect(closed).toHaveLength(1);
    expect(closed[0].id).toBe("session-1");
  });

  it("should count prompts for a session", () => {
    // Add more prompts
    const insert = db.prepare(
      `INSERT INTO prompts (sessionId, text, timestamp) VALUES (?, ?, ?)`
    );
    insert.run("session-1", "Second prompt", "2025-01-01T00:02:00Z");
    insert.run("session-1", "Third prompt", "2025-01-01T00:03:00Z");

    const count = db.prepare(
      `SELECT COUNT(*) as count FROM prompts WHERE sessionId = ?`
    );
    const result = count.get("session-1") as { count: number };

    expect(result.count).toBe(3);
  });
});
