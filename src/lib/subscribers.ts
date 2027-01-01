import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { subscribersFile } from "./paths";

export type Subscriber = {
  email: string;
  createdAt: string;
};

export async function listSubscribers(): Promise<Subscriber[]> {
  try {
    const parsed = JSON.parse(await readFile(subscribersFile(), "utf8")) as Subscriber[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function addSubscriber(email: string) {
  const current = await listSubscribers();
  if (current.some((item) => item.email === email)) return "exists" as const;
  const next = [{ email, createdAt: new Date().toISOString() }, ...current];
  const file = subscribersFile();
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(next, null, 2));
  return "added" as const;
}
