#!/usr/bin/env node
/**
 * Build Cataluxe and write dist/cataluxe-host.zip for Whogohost / Passenger.
 * Cross-platform: Windows, macOS, Linux. No bash required.
 */
import { spawn } from "node:child_process";
import { createWriteStream } from "node:fs";
import {
  cp,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { crc32 as zlibCrc32, deflateRawSync } from "node:zlib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const zipPath = path.join(distDir, "cataluxe-host.zip");
const standaloneDir = path.join(root, ".next", "standalone");

const SHARP_VERSION = "0.35.6";
const LIBVIPS_VERSION = "1.3.5";
const LINUX_SHARP_PACKAGES = [
  { name: "@img/sharp-linux-x64", version: SHARP_VERSION, libc: "glibc", required: true },
  { name: "@img/sharp-libvips-linux-x64", version: LIBVIPS_VERSION, libc: "glibc", required: true },
  { name: "@img/sharp-linuxmusl-x64", version: SHARP_VERSION, libc: "musl", required: false },
  { name: "@img/sharp-libvips-linuxmusl-x64", version: LIBVIPS_VERSION, libc: "musl", required: false },
];

function run(command, args, extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: "inherit",
      env: { ...process.env, ...extraEnv },
      shell: process.platform === "win32",
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited with ${code}`));
    });
  });
}

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

async function findStandaloneRoot(dir) {
  if (await exists(path.join(dir, "server.js"))) return dir;
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const nested = path.join(dir, entry.name);
    if (await exists(path.join(nested, "server.js"))) return nested;
  }
  throw new Error("Could not find standalone server.js after next build.");
}

async function copyDir(from, to) {
  await mkdir(path.dirname(to), { recursive: true });
  await cp(from, to, { recursive: true, dereference: true, force: true });
}

async function stripEnvFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules") continue;
      await stripEnvFiles(full);
      continue;
    }
    if (entry.name === ".env" || entry.name.startsWith(".env.")) {
      await rm(full, { force: true });
    }
  }
}

async function ensureLinuxSharp(packageRoot) {
  const destRoot = path.join(packageRoot, "node_modules");
  await mkdir(destRoot, { recursive: true });

  const missing = [];
  for (const pkg of LINUX_SHARP_PACKAGES) {
    const dest = path.join(destRoot, ...pkg.name.split("/"));
    if (await exists(dest)) continue;
    const local = path.join(root, "node_modules", ...pkg.name.split("/"));
    if (await exists(local)) {
      await copyDir(local, dest);
      continue;
    }
    missing.push(pkg);
  }
  if (!missing.length) return;

  for (const libc of ["glibc", "musl"]) {
    const group = missing.filter((pkg) => pkg.libc === libc);
    if (!group.length) continue;
    const tmp = await mkdtemp(path.join(os.tmpdir(), "cataluxe-sharp-"));
    try {
      await writeFile(
        path.join(tmp, "package.json"),
        JSON.stringify({ name: "cataluxe-sharp-linux", private: true }, null, 2),
      );
      const specs = group.map((pkg) => `${pkg.name}@${pkg.version}`);
      try {
        await new Promise((resolve, reject) => {
          const child = spawn(
            "npm",
            ["install", "--omit=dev", "--no-package-lock", "--ignore-scripts", "--force", ...specs],
            {
              cwd: tmp,
              stdio: "inherit",
              env: {
                ...process.env,
                npm_config_os: "linux",
                npm_config_cpu: "x64",
                npm_config_libc: libc,
              },
              shell: process.platform === "win32",
            },
          );
          child.on("error", reject);
          child.on("exit", (code) => {
            if (code === 0) resolve();
            else reject(new Error(`npm install linux ${libc} sharp packages exited with ${code}`));
          });
        });
      } catch (error) {
        if (group.every((pkg) => !pkg.required)) {
          console.warn(`Optional ${libc} Sharp packages were skipped: ${error instanceof Error ? error.message : error}`);
          continue;
        }
        throw error;
      }
      for (const pkg of group) {
        const from = path.join(tmp, "node_modules", ...pkg.name.split("/"));
        const dest = path.join(destRoot, ...pkg.name.split("/"));
        if (!(await exists(from))) {
          if (!pkg.required) continue;
          throw new Error(`Linux Sharp package ${pkg.name} was not installed.`);
        }
        await copyDir(from, dest);
      }
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  }
}

function crc32(buffer) {
  if (typeof zlibCrc32 === "function") return zlibCrc32(buffer) >>> 0;
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i];
    for (let bit = 0; bit < 8; bit += 1) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date) {
  const year = Math.max(date.getFullYear(), 1980);
  const dosTime =
    (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { dosTime, dosDate };
}

async function collectFiles(dir, prefix = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(full, relative)));
    } else if (entry.isFile()) {
      files.push({ relative: relative.replaceAll("\\", "/"), full });
    }
  }
  return files;
}

async function writeZip(sourceDir, outFile) {
  await mkdir(path.dirname(outFile), { recursive: true });
  const files = await collectFiles(sourceDir);
  const chunks = [];
  const centrals = [];
  let offset = 0;

  for (const file of files) {
    const data = await readFile(file.full);
    const compressed = deflateRawSync(data);
    const useStore = compressed.length >= data.length;
    const payload = useStore ? data : compressed;
    const method = useStore ? 0 : 8;
    const crc = crc32(data);
    const name = Buffer.from(file.relative, "utf8");
    const { dosTime, dosDate } = dosDateTime(new Date());

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(dosTime, 10);
    local.writeUInt16LE(dosDate, 12);
    local.writeUInt32LE(crc >>> 0, 14);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);

    chunks.push(local, name, payload);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(dosTime, 12);
    central.writeUInt16LE(dosDate, 14);
    central.writeUInt32LE(crc >>> 0, 16);
    central.writeUInt32LE(payload.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);

    offset += local.length + name.length + payload.length;
  }

  const centralSize = centrals.reduce((sum, buf) => sum + buf.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);

  await new Promise((resolve, reject) => {
    const stream = createWriteStream(outFile);
    stream.on("error", reject);
    stream.on("finish", resolve);
    for (const chunk of chunks) stream.write(chunk);
    for (const chunk of centrals) stream.write(chunk);
    stream.end(end);
  });
}

async function main() {
  console.log("Building Cataluxe for shared hosting…");
  await run("npx", ["next", "build"], {
    NODE_ENV: "production",
    CATALUXE_HOST_PACKAGE: "1",
  });

  if (!(await exists(standaloneDir))) {
    throw new Error("next build did not produce .next/standalone. Check output: 'standalone'.");
  }

  const builtRoot = await findStandaloneRoot(standaloneDir);
  const stage = await mkdtemp(path.join(os.tmpdir(), "cataluxe-pack-"));

  try {
    await copyDir(builtRoot, stage);

    const publicSrc = path.join(root, "public");
    const publicDest = path.join(stage, "public");
    await mkdir(publicDest, { recursive: true });
    const publicEntries = await readdir(publicSrc, { withFileTypes: true });
    for (const entry of publicEntries) {
      if (entry.name === "uploads") {
        await mkdir(path.join(publicDest, "uploads"), { recursive: true });
        const keep = path.join(publicSrc, "uploads", ".gitkeep");
        if (await exists(keep)) {
          await cp(keep, path.join(publicDest, "uploads", ".gitkeep"));
        }
        continue;
      }
      await copyDir(path.join(publicSrc, entry.name), path.join(publicDest, entry.name));
    }

    const staticSrc = path.join(root, ".next", "static");
    if (!(await exists(staticSrc))) {
      throw new Error("Missing .next/static after build.");
    }
    await copyDir(staticSrc, path.join(stage, ".next", "static"));

    // Next 16 tracing can omit dynamically required runtime files. Overlay the
    // installed Next package so Passenger can render pages and API routes.
    for (const pkg of ["next", "react", "react-dom"]) {
      const from = path.join(root, "node_modules", pkg);
      if (await exists(from)) {
        await copyDir(from, path.join(stage, "node_modules", pkg));
      }
    }

    await cp(path.join(root, "server.js"), path.join(stage, "server.js"));

    const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
    await writeFile(
      path.join(stage, "package.json"),
      JSON.stringify(
        {
          name: "cataluxe",
          private: true,
          version: pkg.version || "0.1.0",
          engines: { node: ">=20.9.0" },
          scripts: { start: "node server.js" },
        },
        null,
        2,
      ),
    );

    await stripEnvFiles(stage);
    for (const extra of [
      "data",
      "src",
      "scripts",
      "dist",
      "AGENTS.md",
      "README.md",
      "DEPLOY-WHOGOHOST.md",
      "eslint.config.mjs",
      "next.config.ts",
      "package-lock.json",
      "tsconfig.json",
    ]) {
      await rm(path.join(stage, extra), { recursive: true, force: true });
    }
    await ensureLinuxSharp(stage);

    await rm(zipPath, { force: true });
    await writeZip(stage, zipPath);
    const zipStat = await stat(zipPath);
    console.log(`Wrote ${zipPath} (${Math.round(zipStat.size / 1024 / 1024)} MB)`);
    console.log("Upload that zip, extract it into the Node.js application folder, then Restart.");
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
