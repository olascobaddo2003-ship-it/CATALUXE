"use strict";

/**
 * Passenger / Node host startup file.
 * Listens on process.env.PORT (Passenger replaces the socket).
 * Works with a full `next build` tree and with the standalone upload package.
 */

const fs = require("fs");
const path = require("path");
const { createServer } = require("http");
const { parse } = require("url");

const dir = __dirname;
process.chdir(dir);
process.env.NODE_ENV = process.env.NODE_ENV || "production";

const port = Number.parseInt(process.env.PORT || "3000", 10);
const hostname = process.env.HOSTNAME || "0.0.0.0";

function ensureDir(target) {
  fs.mkdirSync(target, { recursive: true });
}

function prepareDataDirs() {
  const dataDir = process.env.DATA_DIR?.trim()
    ? path.resolve(process.env.DATA_DIR.trim())
    : path.join(dir, "data");
  ensureDir(dataDir);

  const uploadDir = process.env.UPLOAD_DIR?.trim()
    ? path.resolve(process.env.UPLOAD_DIR.trim())
    : process.env.DATA_DIR?.trim()
      ? path.join(dataDir, "uploads")
      : path.join(dir, "public", "uploads");
  ensureDir(uploadDir);
}

function loadStandaloneConfig() {
  const candidates = [
    path.join(dir, ".next", "required-server-files.json"),
    path.join(dir, "required-server-files.json"),
  ];
  for (const file of candidates) {
    if (!fs.existsSync(file)) continue;
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    if (parsed && parsed.config) return parsed.config;
  }
  return null;
}

async function startStandalone() {
  const nextConfig = loadStandaloneConfig();
  if (nextConfig) {
    process.env.__NEXT_PRIVATE_STANDALONE_CONFIG = JSON.stringify(nextConfig);
  }
  require("next");
  const { startServer } = require("next/dist/server/lib/start-server");
  let keepAliveTimeout = Number.parseInt(process.env.KEEP_ALIVE_TIMEOUT, 10);
  if (!Number.isFinite(keepAliveTimeout) || keepAliveTimeout < 0) {
    keepAliveTimeout = undefined;
  }
  await startServer({
    dir,
    isDev: false,
    config: nextConfig || undefined,
    hostname,
    port,
    allowRetry: false,
    keepAliveTimeout,
  });
}

async function startWithNext() {
  const next = require("next");
  const app = next({ dev: false, dir, hostname, port });
  const handle = app.getRequestHandler();
  await app.prepare();
  await new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      handle(req, res, parse(req.url, true)).catch((error) => {
        console.error(error);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end("Internal Server Error");
        }
      });
    });
    server.on("error", reject);
    server.listen(port, hostname, resolve);
  });
}

async function main() {
  prepareDataDirs();
  const standaloneMarker = path.join(dir, ".next", "required-server-files.json");
  if (fs.existsSync(standaloneMarker) || fs.existsSync(path.join(dir, "required-server-files.json"))) {
    await startStandalone();
    return;
  }
  await startWithNext();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
