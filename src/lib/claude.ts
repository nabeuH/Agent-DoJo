import fs from "fs";
import os from "os";
import path from "path";

const CLAUDE_PROJECTS_DIR = path.join(os.homedir(), ".claude", "projects");

function extractTextBlocks(content: unknown): string | null {
  if (!Array.isArray(content)) {
    return null;
  }

  const text = content
    .flatMap((block) => {
      if (!block || typeof block !== "object") {
        return [];
      }

      const candidate = block as { type?: string; text?: unknown };
      return candidate.type === "text" && typeof candidate.text === "string"
        ? [candidate.text.trim()]
        : [];
    })
    .filter(Boolean)
    .join("\n\n")
    .trim();

  return text || null;
}

function getDirectResponse(body: Record<string, unknown>): string | null {
  const directCandidates = [
    body.response,
    body.assistant_response,
    body.output,
    body.completion,
  ];

  for (const candidate of directCandidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  const message = body.message;
  if (message && typeof message === "object") {
    const responseFromMessage = extractTextBlocks(
      (message as { content?: unknown }).content
    );
    if (responseFromMessage) {
      return responseFromMessage;
    }
  }

  return null;
}

export function resolveClaudeResponse(
  body: Record<string, unknown>
): { response: string | null; transcriptPath: string | null } {
  const transcriptPath = resolveTranscriptPath(
    typeof body.session_id === "string" ? body.session_id : null,
    typeof body.transcript_path === "string" ? body.transcript_path : null
  );

  return {
    response: getDirectResponse(body) ?? readLatestAssistantResponse(transcriptPath),
    transcriptPath,
  };
}

function resolveTranscriptPath(
  sessionId: string | null,
  transcriptPath: string | null
): string | null {
  if (transcriptPath && fs.existsSync(transcriptPath)) {
    return transcriptPath;
  }

  if (!sessionId || !fs.existsSync(CLAUDE_PROJECTS_DIR)) {
    return null;
  }

  const projectDirs = fs.readdirSync(CLAUDE_PROJECTS_DIR, { withFileTypes: true });
  for (const dirent of projectDirs) {
    if (!dirent.isDirectory()) {
      continue;
    }

    const candidate = path.join(CLAUDE_PROJECTS_DIR, dirent.name, `${sessionId}.jsonl`);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

export function readLatestAssistantResponse(transcriptPath: string | null): string | null {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) {
    return null;
  }

  const lines = fs.readFileSync(transcriptPath, "utf8").split("\n").filter(Boolean);

  for (let index = lines.length - 1; index >= 0; index -= 1) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(lines[index]);
    } catch {
      continue;
    }

    if (!parsed || typeof parsed !== "object") {
      continue;
    }

    const record = parsed as {
      type?: string;
      message?: { role?: string; content?: unknown };
    };

    if (record.type !== "assistant" || record.message?.role !== "assistant") {
      continue;
    }

    const response = extractTextBlocks(record.message.content);
    if (response) {
      return response;
    }
  }

  return null;
}
