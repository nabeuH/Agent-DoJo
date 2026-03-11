import Database, { type Database as DatabaseType } from "better-sqlite3";
import path from "path";
import fs from "fs";
import os from "os";
import { projects as seedProjects, taskBoardSeed } from "@/lib/projects";

type CliType = "claude" | "codex";
type TaskBoardStatus = "backlog" | "in-progress" | "on-hold" | "testing" | "done";
type TaskPriority = "Low" | "Medium" | "High";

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
      cliType TEXT NOT NULL DEFAULT 'claude',
      transcriptPath TEXT,
      lastPromptAt TEXT,
      lastResponseAt TEXT,
      logPath TEXT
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

    CREATE TABLE IF NOT EXISTS projects (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      phase TEXT NOT NULL,
      summary TEXT NOT NULL,
      stack TEXT NOT NULL,
      health TEXT NOT NULL,
      updatedLabel TEXT NOT NULL,
      focus TEXT NOT NULL,
      completion TEXT NOT NULL,
      openItems TEXT NOT NULL,
      risk TEXT NOT NULL,
      highlightsJson TEXT NOT NULL,
      backlogJson TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS task_board_cards (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      projectSlug TEXT NOT NULL,
      projectName TEXT NOT NULL,
      description TEXT NOT NULL,
      tagsJson TEXT NOT NULL,
      sortOrder INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS saved_views (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      scope TEXT NOT NULL DEFAULT 'dashboard',
      filtersJson TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS workflow_snapshots (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      filePath TEXT NOT NULL,
      description TEXT,
      content TEXT NOT NULL,
      groupTitle TEXT NOT NULL,
      groupDescription TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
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
    _db.exec(`ALTER TABLE sessions ADD COLUMN transcriptPath TEXT`);
  } catch {
    // Column already exists, ignore
  }

  try {
    _db.exec(`ALTER TABLE sessions ADD COLUMN lastPromptAt TEXT`);
  } catch {
    // Column already exists, ignore
  }

  try {
    _db.exec(`ALTER TABLE sessions ADD COLUMN lastResponseAt TEXT`);
  } catch {
    // Column already exists, ignore
  }

  try {
    _db.exec(`ALTER TABLE sessions ADD COLUMN logPath TEXT`);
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

  seedPlanningTables(_db);

  return _db;
}

function seedPlanningTables(db: DatabaseType) {
  const projectCount = db.prepare(`SELECT COUNT(*) as count FROM projects`).get() as { count: number };
  if (projectCount.count === 0) {
    const insertProject = db.prepare(
      `INSERT INTO projects
       (slug, name, category, phase, summary, stack, health, updatedLabel, focus, completion, openItems, risk, highlightsJson, backlogJson)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const project of seedProjects) {
      insertProject.run(
        project.slug,
        project.name,
        project.category,
        project.phase,
        project.summary,
        project.stack,
        project.health,
        project.updatedLabel,
        project.stats.focus,
        project.stats.completion,
        project.stats.openItems,
        project.stats.risk,
        JSON.stringify(project.highlights),
        JSON.stringify(project.backlog)
      );
    }
  }

  const cardCount = db.prepare(`SELECT COUNT(*) as count FROM task_board_cards`).get() as { count: number };
  if (cardCount.count === 0) {
    const insertCard = db.prepare(
      `INSERT INTO task_board_cards
       (id, title, status, priority, projectSlug, projectName, description, tagsJson, sortOrder)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    taskBoardSeed.forEach((card, index) => {
      insertCard.run(
        card.id,
        card.title,
        "done",
        card.priority,
        card.projectSlug,
        card.projectName,
        card.description,
        JSON.stringify(card.tags),
        index
      );
    });
  }

  const markDone = db.prepare(`UPDATE task_board_cards SET status = 'done' WHERE id = ?`);
  for (const card of taskBoardSeed) {
    markDone.run(card.id);
  }
}

export function createSession(
  id: string,
  cwd: string,
  projectName: string,
  startTime: string,
  cliType: CliType = "claude",
  transcriptPath?: string | null
): { session: Session; created: boolean } {
  const db = getDb();
  const insert = db.prepare(
    `INSERT OR IGNORE INTO sessions (id, cwd, projectName, startTime, status, cliType, transcriptPath, logPath)
     VALUES (?, ?, ?, ?, 'active', ?, ?, ?)`
  );
  const result = insert.run(id, cwd, projectName, startTime, cliType, transcriptPath ?? null, transcriptPath ?? null);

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
  transcriptPath?: string | null;
  logPath?: string | null;
  lastPromptAt?: string | null;
  lastResponseAt?: string | null;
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

    db.prepare(
      `UPDATE sessions SET transcriptPath = ?, logPath = ?, lastPromptAt = ?, lastResponseAt = ? WHERE id = ?`
    ).run(
      input.transcriptPath ?? null,
      input.logPath ?? input.transcriptPath ?? null,
      input.lastPromptAt ?? null,
      input.lastResponseAt ?? null,
      input.id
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
     SET cwd = ?, projectName = ?, startTime = ?, endTime = ?, status = ?, cliType = ?,
         transcriptPath = COALESCE(?, transcriptPath),
         logPath = COALESCE(?, logPath),
         lastPromptAt = COALESCE(?, lastPromptAt),
         lastResponseAt = COALESCE(?, lastResponseAt)
     WHERE id = ?`
  );
  update.run(
    input.cwd,
    input.projectName,
    input.startTime,
    input.endTime ?? null,
    input.status,
    input.cliType,
    input.transcriptPath ?? null,
    input.logPath ?? input.transcriptPath ?? null,
    input.lastPromptAt ?? null,
    input.lastResponseAt ?? null,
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
  db.prepare(`UPDATE sessions SET lastPromptAt = ? WHERE id = ?`).run(timestamp, sessionId);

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
    db.prepare(`UPDATE sessions SET lastPromptAt = ?, lastResponseAt = COALESCE(?, lastResponseAt) WHERE id = ?`).run(
      input.timestamp,
      input.response ? input.timestamp : null,
      input.sessionId
    );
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
  db.prepare(
    `UPDATE sessions SET lastPromptAt = ?, lastResponseAt = COALESCE(?, lastResponseAt) WHERE id = ?`
  ).run(input.timestamp, input.response ? input.timestamp : null, input.sessionId);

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
  const lessonCountRow = db
    .prepare(`SELECT COUNT(*) as count FROM lessons WHERE sessionId = ?`)
    .get(id) as { count: number };
  return { ...session, prompts, lessonCount: lessonCountRow.count, ...deriveSessionState(session) };
}

export function getAllSessions(status?: string) {
  return getSessions({ status });
}

export function getSessions(filters: SessionQueryFilters = {}) {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.status) {
    conditions.push("s.status = ?");
    params.push(filters.status);
  }
  if (filters.cliType) {
    conditions.push("s.cliType = ?");
    params.push(filters.cliType);
  }
  if (filters.search) {
    conditions.push("(LOWER(s.projectName) LIKE ? OR LOWER(s.cwd) LIKE ? OR LOWER(s.id) LIKE ?)");
    const needle = `%${filters.search.toLowerCase()}%`;
    params.push(needle, needle, needle);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const stmt = db.prepare(
    `SELECT s.*,
      COUNT(DISTINCT p.id) as promptCount,
      MAX(p.timestamp) as lastPromptAtComputed,
      MAX(CASE WHEN p.response IS NOT NULL THEN p.timestamp END) as lastResponseAtComputed,
      (SELECT text FROM prompts WHERE sessionId = s.id ORDER BY timestamp DESC LIMIT 1) as lastPrompt,
      (SELECT response FROM prompts WHERE sessionId = s.id AND response IS NOT NULL ORDER BY timestamp DESC LIMIT 1) as latestResponse,
      (SELECT COUNT(*) FROM lessons WHERE sessionId = s.id) as lessonCount
    FROM sessions s
    LEFT JOIN prompts p ON p.sessionId = s.id
    ${where}
    GROUP BY s.id`
  );

  let rows = stmt.all(...params) as SessionWithCount[];
  rows = rows.map((row) => {
    const lastPromptAt = row.lastPromptAt ?? row.lastPromptAtComputed ?? null;
    const lastResponseAt = row.lastResponseAt ?? row.lastResponseAtComputed ?? null;
    return {
      ...row,
      lastPromptAt,
      lastResponseAt,
      ...deriveSessionState({
        ...row,
        lastPromptAt,
        lastResponseAt,
      }),
    };
  });

  if (filters.hasLessons === true) {
    rows = rows.filter((row) => row.lessonCount > 0);
  }
  if (filters.staleOnly) {
    rows = rows.filter((row) => row.stale);
  }
  if (filters.awaitingResponseOnly) {
    rows = rows.filter((row) => row.healthState === "awaiting-response");
  }
  if (typeof filters.minPromptCount === "number") {
    const minPromptCount = filters.minPromptCount;
    rows = rows.filter((row) => row.promptCount >= minPromptCount);
  }
  if (typeof filters.maxPromptCount === "number") {
    const maxPromptCount = filters.maxPromptCount;
    rows = rows.filter((row) => row.promptCount <= maxPromptCount);
  }

  rows.sort((a, b) => {
    const sortBy = filters.sortBy ?? "latestActivity";
    if (sortBy === "projectName") {
      return a.projectName.localeCompare(b.projectName);
    }
    if (sortBy === "promptCount") {
      return (b.promptCount ?? 0) - (a.promptCount ?? 0);
    }
    if (sortBy === "duration") {
      return (
        getSessionDurationMs(b.startTime, b.endTime) - getSessionDurationMs(a.startTime, a.endTime)
      );
    }
    const aTime = new Date(a.lastActivityTime ?? a.startTime).getTime();
    const bTime = new Date(b.lastActivityTime ?? b.startTime).getTime();
    return bTime - aTime;
  });

  return rows;
}

export function updatePromptResponse(promptId: number, response: string) {
  const db = getDb();
  const prompt = db.prepare(`SELECT * FROM prompts WHERE id = ?`).get(promptId) as Prompt | undefined;
  const update = db.prepare(
    `UPDATE prompts SET response = ? WHERE id = ?`
  );
  update.run(response, promptId);
  if (prompt) {
    const timestamp = new Date().toISOString();
    db.prepare(`UPDATE sessions SET lastResponseAt = ? WHERE id = ?`).run(timestamp, prompt.sessionId);
  }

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
  db.prepare(`UPDATE sessions SET lastResponseAt = ? WHERE id = ?`).run(new Date().toISOString(), sessionId);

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

export function resetAllData() {
  const db = getDb();
  db.prepare(`DELETE FROM prompts`).run();
  db.prepare(`DELETE FROM lessons`).run();
  db.prepare(`DELETE FROM sessions`).run();
  db.prepare(`DELETE FROM saved_views`).run();
  resetTaskBoardCards();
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

export function setLessonApplied(id: number, applied: number): Lesson | null {
  const db = getDb();
  const select = db.prepare(`SELECT * FROM lessons WHERE id = ?`);
  const lesson = select.get(id) as Lesson | undefined;

  if (!lesson) {
    return null;
  }

  db.prepare(`UPDATE lessons SET applied = ? WHERE id = ?`).run(applied ? 1 : 0, id);
  return { ...lesson, applied: applied ? 1 : 0 };
}

export function markLessonResolved(id: number, resolved: number): Lesson | null {
  const db = getDb();
  const select = db.prepare(`SELECT * FROM lessons WHERE id = ?`);
  const lesson = select.get(id) as Lesson | undefined;

  if (!lesson) {
    return null;
  }

  db.prepare(`UPDATE lessons SET resolved = ? WHERE id = ?`).run(resolved ? 1 : 0, id);
  return { ...lesson, resolved: resolved ? 1 : 0 };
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

export function getProjects(): ProjectRecord[] {
  const db = getDb();
  const rows = db.prepare(`SELECT * FROM projects ORDER BY name ASC`).all() as ProjectRow[];
  return rows.map(mapProjectRow);
}

export function getProjectBySlugFromDb(slug: string): ProjectRecord | null {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM projects WHERE slug = ?`).get(slug) as ProjectRow | undefined;
  return row ? mapProjectRow(row) : null;
}

export function getTaskBoardCards(): TaskBoardCard[] {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM task_board_cards ORDER BY sortOrder ASC, title ASC`)
    .all() as TaskBoardCardRow[];
  return rows.map(mapTaskBoardCardRow);
}

export function upsertTaskBoardCard(input: TaskBoardCardInput): TaskBoardCard {
  const db = getDb();
  const nowOrderRow = db.prepare(`SELECT COALESCE(MAX(sortOrder), -1) as maxOrder FROM task_board_cards`).get() as {
    maxOrder: number;
  };
  const sortOrder = input.sortOrder ?? nowOrderRow.maxOrder + 1;

  db.prepare(
    `INSERT INTO task_board_cards
     (id, title, status, priority, projectSlug, projectName, description, tagsJson, sortOrder)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       title = excluded.title,
       status = excluded.status,
       priority = excluded.priority,
       projectSlug = excluded.projectSlug,
       projectName = excluded.projectName,
       description = excluded.description,
       tagsJson = excluded.tagsJson,
       sortOrder = excluded.sortOrder`
  ).run(
    input.id,
    input.title,
    input.status,
    input.priority,
    input.projectSlug,
    input.projectName,
    input.description,
    JSON.stringify(input.tags),
    sortOrder
  );

  const row = db.prepare(`SELECT * FROM task_board_cards WHERE id = ?`).get(input.id) as TaskBoardCardRow;
  return mapTaskBoardCardRow(row);
}

export function deleteTaskBoardCard(id: string): boolean {
  const db = getDb();
  const result = db.prepare(`DELETE FROM task_board_cards WHERE id = ?`).run(id);
  return result.changes > 0;
}

export function updateTaskBoardOrder(cards: Array<{ id: string; status: TaskBoardStatus; sortOrder: number }>) {
  const db = getDb();
  const update = db.prepare(`UPDATE task_board_cards SET status = ?, sortOrder = ? WHERE id = ?`);
  const transaction = db.transaction((entries: Array<{ id: string; status: TaskBoardStatus; sortOrder: number }>) => {
    for (const entry of entries) {
      update.run(entry.status, entry.sortOrder, entry.id);
    }
  });
  transaction(cards);
}

export function resetTaskBoardCards() {
  const db = getDb();
  db.prepare(`DELETE FROM task_board_cards`).run();
  const insertCard = db.prepare(
    `INSERT INTO task_board_cards
     (id, title, status, priority, projectSlug, projectName, description, tagsJson, sortOrder)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  taskBoardSeed.forEach((card, index) => {
    insertCard.run(
      card.id,
      card.title,
      "done",
      card.priority,
      card.projectSlug,
      card.projectName,
      card.description,
      JSON.stringify(card.tags),
      index
    );
  });
  return getTaskBoardCards();
}

export function getSavedViews(scope = "dashboard"): SavedView[] {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM saved_views WHERE scope = ? ORDER BY updatedAt DESC, name ASC`)
    .all(scope) as SavedViewRow[];
  return rows.map((row) => ({
    ...row,
    filters: safeJsonParse<Record<string, unknown>>(row.filtersJson, {}),
  }));
}

export function upsertSavedView(input: {
  id: string;
  name: string;
  scope?: string;
  filters: Record<string, unknown>;
}): SavedView {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO saved_views (id, name, scope, filtersJson, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       scope = excluded.scope,
       filtersJson = excluded.filtersJson,
       updatedAt = excluded.updatedAt`
  ).run(input.id, input.name, input.scope ?? "dashboard", JSON.stringify(input.filters), now, now);

  const row = db.prepare(`SELECT * FROM saved_views WHERE id = ?`).get(input.id) as SavedViewRow;
  return {
    ...row,
    filters: safeJsonParse<Record<string, unknown>>(row.filtersJson, {}),
  };
}

export function deleteSavedView(id: string): boolean {
  const db = getDb();
  return db.prepare(`DELETE FROM saved_views WHERE id = ?`).run(id).changes > 0;
}

export function saveWorkflowSnapshot(input: WorkflowSnapshotInput) {
  const db = getDb();
  const updatedAt = input.updatedAt ?? new Date().toISOString();
  db.prepare(
    `INSERT INTO workflow_snapshots
     (id, title, filePath, description, content, groupTitle, groupDescription, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       title = excluded.title,
       filePath = excluded.filePath,
       description = excluded.description,
       content = excluded.content,
       groupTitle = excluded.groupTitle,
       groupDescription = excluded.groupDescription,
       updatedAt = excluded.updatedAt`
  ).run(
    input.id,
    input.title,
    input.filePath,
    input.description ?? null,
    input.content,
    input.groupTitle,
    input.groupDescription,
    updatedAt
  );
}

export function getWorkflowSnapshots(): WorkflowSnapshotGroup[] {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM workflow_snapshots ORDER BY groupTitle ASC, title ASC`)
    .all() as WorkflowSnapshotRow[];
  const grouped = new Map<string, WorkflowSnapshotGroup>();

  for (const row of rows) {
    const key = `${row.groupTitle}::${row.groupDescription}`;
    if (!grouped.has(key)) {
      grouped.set(key, {
        title: row.groupTitle,
        description: row.groupDescription,
        sections: [],
      });
    }
    grouped.get(key)!.sections.push({
      title: row.title,
      filePath: row.filePath,
      description: row.description ?? undefined,
      content: row.content,
      updatedAt: row.updatedAt,
    });
  }

  return Array.from(grouped.values());
}

export function markTaskBoardCardsDone(ids: string[]) {
  const db = getDb();
  const stmt = db.prepare(`UPDATE task_board_cards SET status = 'done' WHERE id = ?`);
  const tx = db.transaction((cardIds: string[]) => {
    for (const id of cardIds) {
      stmt.run(id);
    }
  });
  tx(ids);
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
/** @deprecated Use setLessonApplied instead */
export const setMistakeApplied = setLessonApplied;
/** @deprecated Use markLessonResolved instead */
export const markMistakeResolved = markLessonResolved;
/** @deprecated Use deleteLesson instead */
export const deleteMistake = deleteLesson;
/** @deprecated Use getLessonStats instead */
export const getMistakeStats = getLessonStats;

export function getDatabase() {
  return getDb();
}

// Types for DB rows
interface Session {
  id: string;
  cwd: string;
  projectName: string;
  startTime: string;
  endTime: string | null;
  status: "active" | "closed";
  cliType: CliType;
  transcriptPath: string | null;
  lastPromptAt: string | null;
  lastResponseAt: string | null;
  logPath: string | null;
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
  latestResponse?: string | null;
  lessonCount: number;
  lastPromptAtComputed?: string | null;
  lastResponseAtComputed?: string | null;
  lastActivityTime?: string;
  stale?: boolean;
  awaitingResponse?: boolean;
  healthState?: SessionHealthState;
  alertLevel?: "none" | "warning" | "critical";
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

type SessionHealthState = "active-progress" | "awaiting-response" | "stale" | "closed";

interface SessionQueryFilters {
  status?: string;
  cliType?: CliType;
  hasLessons?: boolean;
  search?: string;
  staleOnly?: boolean;
  awaitingResponseOnly?: boolean;
  minPromptCount?: number;
  maxPromptCount?: number;
  sortBy?: "latestActivity" | "projectName" | "promptCount" | "duration";
}

interface ProjectRow {
  slug: string;
  name: string;
  category: string;
  phase: string;
  summary: string;
  stack: string;
  health: string;
  updatedLabel: string;
  focus: string;
  completion: string;
  openItems: string;
  risk: string;
  highlightsJson: string;
  backlogJson: string;
}

export interface ProjectRecord {
  slug: string;
  name: string;
  category: string;
  phase: string;
  summary: string;
  stack: string;
  health: string;
  updatedLabel: string;
  stats: {
    focus: string;
    completion: string;
    openItems: string;
    risk: string;
  };
  highlights: string[];
  backlog: Array<{
    title: string;
    subtitle: string;
    tone: string;
    accent: string;
    items: string[];
    footer: string;
  }>;
}

interface TaskBoardCardRow {
  id: string;
  title: string;
  status: TaskBoardStatus;
  priority: TaskPriority;
  projectSlug: string;
  projectName: string;
  description: string;
  tagsJson: string;
  sortOrder: number;
}

export interface TaskBoardCard {
  id: string;
  title: string;
  status: TaskBoardStatus;
  priority: TaskPriority;
  projectSlug: string;
  projectName: string;
  description: string;
  tags: string[];
  sortOrder: number;
}

interface TaskBoardCardInput extends Omit<TaskBoardCard, "sortOrder"> {
  sortOrder?: number;
}

interface SavedViewRow {
  id: string;
  name: string;
  scope: string;
  filtersJson: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedView {
  id: string;
  name: string;
  scope: string;
  filters: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface WorkflowSnapshotRow {
  id: string;
  title: string;
  filePath: string;
  description: string | null;
  content: string;
  groupTitle: string;
  groupDescription: string;
  updatedAt: string;
}

interface WorkflowSnapshotInput {
  id: string;
  title: string;
  filePath: string;
  description?: string | null;
  content: string;
  groupTitle: string;
  groupDescription: string;
  updatedAt?: string;
}

export interface WorkflowSnapshotGroup {
  title: string;
  description: string;
  sections: Array<{
    title: string;
    filePath: string;
    description?: string;
    content: string;
    updatedAt: string;
  }>;
}

function safeJsonParse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function mapProjectRow(row: ProjectRow): ProjectRecord {
  return {
    slug: row.slug,
    name: row.name,
    category: row.category,
    phase: row.phase,
    summary: row.summary,
    stack: row.stack,
    health: row.health,
    updatedLabel: row.updatedLabel,
    stats: {
      focus: row.focus,
      completion: row.completion,
      openItems: row.openItems,
      risk: row.risk,
    },
    highlights: safeJsonParse<string[]>(row.highlightsJson, []),
    backlog: safeJsonParse<ProjectRecord["backlog"]>(row.backlogJson, []),
  };
}

function mapTaskBoardCardRow(row: TaskBoardCardRow): TaskBoardCard {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    priority: row.priority,
    projectSlug: row.projectSlug,
    projectName: row.projectName,
    description: row.description,
    tags: safeJsonParse<string[]>(row.tagsJson, []),
    sortOrder: row.sortOrder,
  };
}

function getSessionDurationMs(startTime: string, endTime?: string | null) {
  return Math.max(0, new Date(endTime ?? new Date().toISOString()).getTime() - new Date(startTime).getTime());
}

function deriveSessionState(
  session: Pick<SessionWithCount, "status" | "startTime" | "lastPromptAt" | "lastResponseAt">
): {
  lastActivityTime: string;
  stale: boolean;
  awaitingResponse: boolean;
  healthState: SessionHealthState;
  alertLevel: "none" | "warning" | "critical";
} {
  const lastActivityTime = session.lastResponseAt ?? session.lastPromptAt ?? session.startTime;
  const lastActivityMs = new Date(lastActivityTime).getTime();
  const ageMs = Date.now() - lastActivityMs;
  const durationMs = getSessionDurationMs(session.startTime, session.status === "closed" ? lastActivityTime : null);
  const awaitingResponse = Boolean(
    session.status === "active" &&
      session.lastPromptAt &&
      (!session.lastResponseAt || new Date(session.lastPromptAt).getTime() > new Date(session.lastResponseAt).getTime())
  );
  const stale = session.status === "active" && ageMs > 5 * 60 * 1000;
  const alertLevel =
    stale || durationMs > 90 * 60 * 1000 ? "critical" : ageMs > 2 * 60 * 1000 || durationMs > 30 * 60 * 1000 ? "warning" : "none";
  const healthState: SessionHealthState =
    session.status === "closed"
      ? "closed"
      : stale
        ? "stale"
        : awaitingResponse
          ? "awaiting-response"
          : "active-progress";

  return {
    lastActivityTime,
    stale,
    awaitingResponse,
    healthState,
    alertLevel,
  };
}

export function resolveWorkflowSnapshotsDir() {
  return path.join(os.homedir(), "Agents");
}
