import { mkdir, readFile, rename, unlink, writeFile } from "fs/promises";
import path from "path";
import { storeFile } from "./paths";
import { createSeed } from "./seed";
import type { Store } from "./types";

let chain: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function writeAtomic(store: Store) {
  const file = storeFile();
  await mkdir(path.dirname(file), { recursive: true });
  const json = JSON.stringify(store, null, 2);
  const tmp = `${file}.tmp`;
  await writeFile(tmp, json);
  try {
    await rename(tmp, file);
  } catch {
    await writeFile(file, json);
    await unlink(tmp).catch(() => undefined);
  }
}

async function ensure() {
  const file = storeFile();
  try {
    await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    await writeAtomic(createSeed());
  }
}

export async function getStore(): Promise<Store> {
  await ensure();
  const raw = await readFile(storeFile(), "utf8");
  return JSON.parse(raw) as Store;
}

export async function updateStore(mutator: (draft: Store) => void) {
  return withLock(async () => {
    await ensure();
    const file = storeFile();
    const store = JSON.parse(await readFile(file, "utf8")) as Store;
    mutator(store);
    await writeAtomic(store);
    return store;
  });
}

export function visibleDrop(status: Store["drops"][number]["status"]) {
  return status === "live" || status === "archived";
}
