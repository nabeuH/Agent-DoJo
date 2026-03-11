import fs from "fs";
import path from "path";
import os from "os";

const SETTINGS_PATH = path.join(os.homedir(), ".claude", "settings.json");
const HOOKS_DIR = path.resolve(__dirname, "..", "hooks");

function main() {
  // Read existing settings or create empty object
  let settings: Record<string, unknown> = {};
  if (fs.existsSync(SETTINGS_PATH)) {
    const raw = fs.readFileSync(SETTINGS_PATH, "utf-8");
    settings = JSON.parse(raw);
  }

  // Ensure hooks key exists
  if (!settings.hooks || typeof settings.hooks !== "object") {
    settings.hooks = {};
  }

  const hooks = settings.hooks as Record<string, unknown>;

  const hookConfigs = {
    SessionStart: {
      script: path.join(HOOKS_DIR, "on-session-start.mjs"),
    },
    UserPromptSubmit: {
      script: path.join(HOOKS_DIR, "on-prompt-submit.mjs"),
    },
    Stop: {
      script: path.join(HOOKS_DIR, "on-prompt-response.mjs"),
    },
    SessionEnd: {
      script: path.join(HOOKS_DIR, "on-session-end.mjs"),
    },
  };

  for (const [event, config] of Object.entries(hookConfigs)) {
    hooks[event] = [
      {
        matcher: "*",
        hooks: [
          {
            type: "command",
            command: `node ${config.script}`,
            timeout: 10,
          },
        ],
      },
    ];
  }

  settings.hooks = hooks;

  // Ensure the directory exists
  const settingsDir = path.dirname(SETTINGS_PATH);
  if (!fs.existsSync(settingsDir)) {
    fs.mkdirSync(settingsDir, { recursive: true });
  }

  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2), "utf-8");
  console.log("Hooks installed successfully!");
  console.log(`Settings written to: ${SETTINGS_PATH}`);
  console.log("\nConfigured hooks:");
  for (const [event, config] of Object.entries(hookConfigs)) {
    console.log(`  ${event} -> node ${config.script}`);
  }
}

main();
