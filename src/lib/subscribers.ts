import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

const file = path.join(process.cwd(), "data", "subscribers.json");

export type Subscriber = {
  email: string;
  createdAt: string;
};

export async function listSubscribers(): Promise<Subscriber[]> {
  try {
    const parsed = JSON.parse(await readFile(file, "utf8")) as Subscriber[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function addSubscriber(email: string) {
  const current = await listSubscribers();
  if (current.some((item) => item.email === email)) return "exists" as const;
  const next = [{ email, createdAt: new Date().toISOString() }, ...current];
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(next, null, 2));
  return "added" as const;
}
