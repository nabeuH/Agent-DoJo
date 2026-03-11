import Database, { type Database as DatabaseType } from "better-sqlite3";
import path from "path";
import fs from "fs";

type CliType = "claude" | "codex";

let _db: DatabaseType | null = null;

function getDb(): DatabaseType {
  if (_db) return _db;

  const configuredDbPath = process.env.DASHBOARD_DB_PATH;
  const DB_PATH = configuredDbPath
    ? path.resolve(configuredDbPath)
    : path.join(process.cwd(), "data", "dashboard.db");
  const DATA_DIR = path.dirname(DB_PATH);

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  _db = new Database(DB_PATH);

  // Enable WAL mode for better concurrent read performance
  _db.pragma("journal_mode = WAL");

  // Create tables
  _db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      cwd TEXT NOT NULL,
      projectName TEXT NOT NULL,
      startTime TEXT NOT NULL,
      endTime TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      cliType TEXT NOT NULL DEFAULT 'claude'
    );

    CREATE TABLE IF NOT EXISTS prompts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sessionId TEXT NOT NULL REFERENCES sessions(id),
      text TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      externalId TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_prompts_sessionId ON prompts(sessionId);
    CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);

    CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sessionId TEXT REFERENCES sessions(id),
      agent TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      lesson TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'medium',
      timestamp TEXT NOT NULL,
      resolved INTEGER NOT NULL DEFAULT 0,
      prompt TEXT,
      response TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_lessons_agent ON lessons(agent);
    CREATE INDEX IF NOT EXISTS idx_lessons_severity ON lessons(severity);
    CREATE INDEX IF NOT EXISTS idx_lessons_resolved ON lessons(resolved);
  `);

  // Migration: rename mistakes table to lessons (idempotent)
  try {
    _db.exec(`ALTER TABLE mistakes RENAME TO lessons`);
  } catch {
    // Table already renamed or doesn't exist, ignore
  }

  // Migration: add response column to prompts table (idempotent)
  try {
    _db.exec(`ALTER TABLE prompts ADD COLUMN response TEXT`);
  } catch {
    // Column already exists, ignore
  }

  try {
    _db.exec(`ALTER TABLE sessions ADD COLUMN cliType TEXT NOT NULL DEFAULT 'claude'`);
  } catch {
    // Column already exists, ignore
  }

  try {
    _db.exec(`ALTER TABLE prompts ADD COLUMN externalId TEXT`);
  } catch {
    // Column already exists, ignore
  }

  _db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_prompts_session_externalId
      ON prompts(sessionId, externalId)
      WHERE externalId IS NOT NULL
  `);

  // Migration: add applied column to lessons table (idempotent)
  try {
    _db.exec(`ALTER TABLE lessons ADD COLUMN applied INTEGER NOT NULL DEFAULT 0`);
  } catch {
    // Column already exists, ignore
  }

  _db.exec(`CREATE INDEX IF NOT EXISTS idx_lessons_applied ON lessons(applied)`);

  // Migration: add prompt and response columns to lessons table (idempotent)
  try {
    _db.exec(`ALTER TABLE lessons ADD COLUMN prompt TEXT`);
  } catch {
    // Column already exists, ignore
  }

  try {
    _db.exec(`ALTER TABLE lessons ADD COLUMN response TEXT`);
  } catch {
    // Column already exists, ignore
  }

  return _db;
}

export function createSession(
  id: string,
  cwd: string,
  projectName: string,
  startTime: string,
  cliType: CliType = "claude"
): { session: Session; created: boolean } {
  const db = getDb();
  const insert = db.prepare(
    `INSERT OR IGNORE INTO sessions (id, cwd, projectName, startTime, status, cliType) VALUES (?, ?, ?, ?, 'active', ?)`
  );
  const result = insert.run(id, cwd, projectName, startTime, cliType);

  const select = db.prepare(`SELECT * FROM sessions WHERE id = ?`);
  const session = select.get(id) as Session;
  return { session, created: result.changes > 0 };
}

export function syncSession(input: {
  id: string;
  cwd: string;
  projectName: string;
  startTime: string;
  endTime?: string | null;
  status: "active" | "closed";
  cliType: CliType;
}): { session: Session; created: boolean; statusChanged: boolean } {
  const db = getDb();
  const select = db.prepare(`SELECT * FROM sessions WHERE id = ?`);
  const existing = select.get(input.id) as Session | undefined;

  if (!existing) {
    const insert = db.prepare(
      `INSERT INTO sessions (id, cwd, projectName, startTime, endTime, status, cliType)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    insert.run(
      input.id,
      input.cwd,
      input.projectName,
      input.startTime,
      input.endTime ?? null,
      input.status,
      input.cliType
    );

    return {
      session: select.get(input.id) as Session,
      created: true,
      statusChanged: false,
    };
  }

  const statusChanged = existing.status !== input.status;
  const update = db.prepare(
    `UPDATE sessions
     SET cwd = ?, projectName = ?, startTime = ?, endTime = ?, status = ?, cliType = ?
     WHERE id = ?`
  );
  update.run(
    input.cwd,
    input.projectName,
    input.startTime,
    input.endTime ?? null,
    input.status,
    input.cliType,
    input.id
  );

  return {
    session: select.get(input.id) as Session,
    created: false,
    statusChanged,
  };
}

export function endSession(id: string, endTime: string): boolean {
  const db = getDb();
  // Only close sessions that are currently active to avoid duplicate close broadcasts
  const update = db.prepare(
    `UPDATE sessions SET endTime = ?, status = 'closed' WHERE id = ? AND status = 'active'`
  );
  const result = update.run(endTime, id);
  return result.changes > 0;
}

export function addPrompt(sessionId: string, text: string, timestamp: string) {
  const db = getDb();
  const insert = db.prepare(
    `INSERT INTO prompts (sessionId, text, timestamp) VALUES (?, ?, ?)`
  );
  const result = insert.run(sessionId, text, timestamp);

  const select = db.prepare(`SELECT * FROM prompts WHERE id = ?`);
  return select.get(result.lastInsertRowid) as Prompt;
}

export function syncPrompt(input: {
  sessionId: string;
  externalId: string;
  text: string;
  timestamp: string;
  response?: string | null;
}): { prompt: Prompt; created: boolean; responseUpdated: boolean } {
  const db = getDb();
  const selectByExternalId = db.prepare(
    `SELECT * FROM prompts WHERE sessionId = ? AND externalId = ?`
  );
  const existing = selectByExternalId.get(input.sessionId, input.externalId) as Prompt | undefined;

  if (!existing) {
    const insert = db.prepare(
      `INSERT INTO prompts (sessionId, text, timestamp, response, externalId)
       VALUES (?, ?, ?, ?, ?)`
    );
    const result = insert.run(
      input.sessionId,
      input.text,
      input.timestamp,
      input.response ?? null,
      input.externalId
    );
    const selectById = db.prepare(`SELECT * FROM prompts WHERE id = ?`);
    return {
      prompt: selectById.get(result.lastInsertRowid) as Prompt,
      created: true,
      responseUpdated: false,
    };
  }

  const responseUpdated =
    input.response !== undefined && (input.response ?? null) !== (existing.response ?? null);

  const update = db.prepare(
    `UPDATE prompts
     SET text = ?, timestamp = ?, response = COALESCE(?, response)
     WHERE id = ?`
  );
  update.run(
    input.text,
    input.timestamp,
    input.response ?? null,
    existing.id
  );

  return {
    prompt: selectByExternalId.get(input.sessionId, input.externalId) as Prompt,
    created: false,
    responseUpdated,
  };
}

export function pruneExternalPrompts(sessionId: string, externalIds: string[]) {
  const db = getDb();

  if (externalIds.length === 0) {
    const removeAll = db.prepare(
      `DELETE FROM prompts WHERE sessionId = ? AND externalId IS NOT NULL`
    );
    removeAll.run(sessionId);
    return;
  }

  const placeholders = externalIds.map(() => "?").join(", ");
  const removeStale = db.prepare(
    `DELETE FROM prompts
     WHERE sessionId = ?
       AND externalId IS NOT NULL
       AND externalId NOT IN (${placeholders})`
  );
  removeStale.run(sessionId, ...externalIds);
}

export function getSession(id: string) {
  const db = getDb();
  const selectSession = db.prepare(`SELECT * FROM sessions WHERE id = ?`);
  const session = selectSession.get(id) as Session | undefined;
  if (!session) return null;

  const selectPrompts = db.prepare(
    `SELECT * FROM prompts WHERE sessionId = ? ORDER BY timestamp ASC`
  );
  const prompts = selectPrompts.all(id) as Prompt[];
  return { ...session, prompts };
}

export function getAllSessions(status?: string) {
  const db = getDb();
  if (status) {
    const stmt = db.prepare(
      `SELECT s.*, COUNT(p.id) as promptCount,
        (SELECT text FROM prompts WHERE sessionId = s.id ORDER BY timestamp DESC LIMIT 1) as lastPrompt
      FROM sessions s
      LEFT JOIN prompts p ON p.sessionId = s.id
      WHERE s.status = ?
      GROUP BY s.id
      ORDER BY s.startTime DESC`
    );
    return stmt.all(status) as SessionWithCount[];
  }

  const stmt = db.prepare(
    `SELECT s.*, COUNT(p.id) as promptCount,
      (SELECT text FROM prompts WHERE sessionId = s.id ORDER BY timestamp DESC LIMIT 1) as lastPrompt
    FROM sessions s
    LEFT JOIN prompts p ON p.sessionId = s.id
    GROUP BY s.id
    ORDER BY s.startTime DESC`
  );
  return stmt.all() as SessionWithCount[];
}

export function updatePromptResponse(promptId: number, response: string) {
  const db = getDb();
  const update = db.prepare(
    `UPDATE prompts SET response = ? WHERE id = ?`
  );
  update.run(response, promptId);

  const select = db.prepare(`SELECT * FROM prompts WHERE id = ?`);
  return select.get(promptId) as Prompt | undefined;
}

export function updateLatestPromptResponse(sessionId: string, response: string): Prompt | undefined {
  const db = getDb();
  // Find the most recent prompt for this session that has no response yet
  const selectLatest = db.prepare(
    `SELECT * FROM prompts WHERE sessionId = ? AND response IS NULL ORDER BY timestamp DESC LIMIT 1`
  );
  const latest = selectLatest.get(sessionId) as Prompt | undefined;
  if (!latest) return undefined;

  const update = db.prepare(`UPDATE prompts SET response = ? WHERE id = ?`);
  update.run(response, latest.id);

  const selectUpdated = db.prepare(`SELECT * FROM prompts WHERE id = ?`);
  return selectUpdated.get(latest.id) as Prompt | undefined;
}

export function getPromptCount(sessionId: string): number {
  const db = getDb();
  const stmt = db.prepare(
    `SELECT COUNT(*) as count FROM prompts WHERE sessionId = ?`
  );
  const row = stmt.get(sessionId) as { count: number };
  return row.count;
}

export function getPromptNearTimestamp(sessionId: string, timestamp: string): Prompt | null {
  const db = getDb();
  // Find the prompt closest to the given timestamp (prefer the one just before or at the timestamp)
  const stmt = db.prepare(
    `SELECT * FROM prompts
     WHERE sessionId = ?
     ORDER BY ABS(julianday(timestamp) - julianday(?)) ASC
     LIMIT 1`
  );
  return (stmt.get(sessionId, timestamp) as Prompt) || null;
}

// --- Lesson functions ---

export function addLesson(data: {
  sessionId?: string | null;
  agent: string;
  category: string;
  description: string;
  lesson: string;
  severity?: string;
  prompt?: string | null;
  response?: string | null;
}): Lesson {
  const db = getDb();
  const timestamp = new Date().toISOString();
  const severity = data.severity || "medium";
  const insert = db.prepare(
    `INSERT INTO lessons (sessionId, agent, category, description, lesson, severity, timestamp, resolved, prompt, response)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
  );
  const result = insert.run(
    data.sessionId || null,
    data.agent,
    data.category,
    data.description,
    data.lesson,
    severity,
    timestamp,
    data.prompt || null,
    data.response || null
  );

  const select = db.prepare(`SELECT * FROM lessons WHERE id = ?`);
  return select.get(result.lastInsertRowid) as Lesson;
}

export function getLessons(filters?: LessonFilters): Lesson[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters?.agent) {
    conditions.push("agent = ?");
    params.push(filters.agent);
  }
  if (filters?.category) {
    conditions.push("category = ?");
    params.push(filters.category);
  }
  if (filters?.severity) {
    conditions.push("severity = ?");
    params.push(filters.severity);
  }
  if (filters?.resolved !== undefined) {
    conditions.push("resolved = ?");
    params.push(filters.resolved);
  }
  if (filters?.applied !== undefined) {
    conditions.push("applied = ?");
    params.push(filters.applied);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const stmt = db.prepare(`SELECT * FROM lessons ${where} ORDER BY timestamp DESC`);
  return stmt.all(...params) as Lesson[];
}

export function getLessonById(id: number): Lesson | null {
  const db = getDb();
  const stmt = db.prepare(`SELECT * FROM lessons WHERE id = ?`);
  return (stmt.get(id) as Lesson) || null;
}


export function clearAllLessons(): number {
  const db = getDb();
  const result = db.prepare(`DELETE FROM lessons`).run();
  return result.changes;
}

export function markLessonApplied(id: number): Lesson | null {
  const db = getDb();
  const select = db.prepare(`SELECT * FROM lessons WHERE id = ?`);
  const lesson = select.get(id) as Lesson | undefined;

  if (!lesson) {
    return null;
  }

  db.prepare(`UPDATE lessons SET applied = 1 WHERE id = ?`).run(id);
  return { ...lesson, applied: 1 };
}

export function deleteLesson(id: number): Lesson | null {
  const db = getDb();
  const select = db.prepare(`SELECT * FROM lessons WHERE id = ?`);
  const lesson = select.get(id) as Lesson | undefined;

  if (!lesson) {
    return null;
  }

  db.prepare(`DELETE FROM lessons WHERE id = ?`).run(id);
  return lesson;
}

export function getLessonStats(): LessonStats {
  const db = getDb();

  const totalRow = db.prepare(`SELECT COUNT(*) as count FROM lessons`).get() as { count: number };
  const resolvedRow = db.prepare(`SELECT COUNT(*) as count FROM lessons WHERE resolved = 1`).get() as { count: number };

  const severityRows = db.prepare(
    `SELECT severity, COUNT(*) as count FROM lessons GROUP BY severity`
  ).all() as { severity: string; count: number }[];

  const agentRows = db.prepare(
    `SELECT agent, COUNT(*) as count FROM lessons GROUP BY agent`
  ).all() as { agent: string; count: number }[];

  const bySeverity: Record<string, number> = {};
  for (const row of severityRows) {
    bySeverity[row.severity] = row.count;
  }

  const byAgent: Record<string, number> = {};
  for (const row of agentRows) {
    byAgent[row.agent] = row.count;
  }

  return {
    total: totalRow.count,
    bySeverity,
    byAgent,
    resolved: resolvedRow.count,
    unresolved: totalRow.count - resolvedRow.count,
  };
}

// Backward-compatible aliases
/** @deprecated Use addLesson instead */
export const addMistake = addLesson;
/** @deprecated Use getLessons instead */
export const getMistakes = getLessons;
/** @deprecated Use getLessonById instead */
export const getMistakeById = getLessonById;
/** @deprecated Use clearAllLessons instead */
export const clearAllMistakes = clearAllLessons;
/** @deprecated Use markLessonApplied instead */
export const markMistakeApplied = markLessonApplied;
/** @deprecated Use deleteLesson instead */
export const deleteMistake = deleteLesson;
/** @deprecated Use getLessonStats instead */
export const getMistakeStats = getLessonStats;

// Types for DB rows
interface Session {
  id: string;
  cwd: string;
  projectName: string;
  startTime: string;
  endTime: string | null;
  status: "active" | "closed";
  cliType: CliType;
}

interface Prompt {
  id: number;
  sessionId: string;
  text: string;
  timestamp: string;
  response: string | null;
  externalId: string | null;
}

interface SessionWithCount extends Session {
  promptCount: number;
  lastPrompt: string | null;
}

interface Lesson {
  id: number;
  sessionId: string | null;
  agent: string;
  category: string;
  description: string;
  lesson: string;
  severity: string;
  timestamp: string;
  resolved: number;
  applied: number;
  prompt: string | null;
  response: string | null;
}

/** @deprecated Use Lesson instead */
type Mistake = Lesson;

interface LessonStats {
  total: number;
  bySeverity: Record<string, number>;
  byAgent: Record<string, number>;
  resolved: number;
  unresolved: number;
}

/** @deprecated Use LessonStats instead */
type MistakeStats = LessonStats;

interface LessonFilters {
  agent?: string;
  category?: string;
  severity?: string;
  resolved?: number;
  applied?: number;
}

/** @deprecated Use LessonFilters instead */
type MistakeFilters = LessonFilters;
