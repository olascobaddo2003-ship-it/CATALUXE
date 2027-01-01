import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function saveImages(files: File[]) {
  if (files.length > 6) {
    throw new Error("Upload up to 6 photos.");
  }
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const urls: string[] = [];
  for (const file of files) {
    const ext = TYPES[file.type];
    if (!ext) throw new Error("Use JPG, PNG, or WebP photos.");
    if (file.size > 8 * 1024 * 1024) throw new Error("Each photo must be under 8MB.");
    const name = `${crypto.randomUUID()}.${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    urls.push(`/uploads/${name}`);
  }
  return urls;
}

export async function removeUploads(urls: string[]) {
  for (const url of urls) {
    if (!url.startsWith("/uploads/")) continue;
    const name = path.basename(url);
    await unlink(path.join(process.cwd(), "public", "uploads", name)).catch(() => undefined);
  }
}
