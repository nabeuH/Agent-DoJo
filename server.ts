import { createServer } from "http";
import next from "next";
import { parse } from "url";
import { initWebSocket } from "./src/lib/ws";
import { initCodexWatcher } from "./src/lib/codex";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  initWebSocket(server);
  if (process.env.DISABLE_CODEX_WATCHER !== "1") {
    initCodexWatcher();
  }

  server.listen(port, () => {
    console.log(`> Dashboard ready on http://${hostname}:${port}`);
    console.log(`> WebSocket available at ws://${hostname}:${port}/ws`);
  });
});
