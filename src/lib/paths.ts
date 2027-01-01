import path from "path";

function resolvedEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? path.resolve(value) : "";
}

/** Catalog, orders, and subscribers. Defaults to ./data for local runs. */
export function dataDir() {
  return resolvedEnv("DATA_DIR") || path.join(/* turbopackIgnore: true */ process.cwd(), "data");
}

export function storeFile() {
  return path.join(/* turbopackIgnore: true */ dataDir(), "store.json");
}

export function subscribersFile() {
  return path.join(/* turbopackIgnore: true */ dataDir(), "subscribers.json");
}

/**
 * Admin photo uploads. Local default stays public/uploads.
 * When DATA_DIR is set (shared hosting), uploads live in DATA_DIR/uploads
 * so they survive redeploys.
 */
export function uploadDir() {
  const explicit = resolvedEnv("UPLOAD_DIR");
  if (explicit) return explicit;
  if (process.env.DATA_DIR?.trim()) return path.join(/* turbopackIgnore: true */ dataDir(), "uploads");
  return path.join(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");
}

export function publicUploadDir() {
  return path.join(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");
}
