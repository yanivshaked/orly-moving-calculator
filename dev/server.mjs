// Local preview without Firebase: node dev/server.mjs, then open http://localhost:8123
// It serves the real site but swaps js/backend.js for dev/fake-backend.js.
// With --live (http://localhost:8124) it uses the real Firebase project, to try the setup before publishing.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const live = process.argv.includes("--live");
const port = live ? 8124 : 8123;
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

createServer(async (request, response) => {
  let path = new URL(request.url, "http://localhost").pathname;
  if (path === "/") path = "/index.html";
  if (path === "/js/backend.js" && !live) path = "/dev/fake-backend.js";
  try {
    const body = await readFile(join(root, normalize(path)));
    response.writeHead(200, { "Content-Type": `${types[extname(path)] ?? "text/plain"}; charset=utf-8`, "Cache-Control": "no-store" });
    response.end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
