import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { publicUploadDir, uploadDir } from "./paths";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function saveImages(files: File[]) {
  if (files.length > 6) {
    throw new Error("Upload up to 6 photos.");
  }
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  const urls: string[] = [];
  for (const file of files) {
    const ext = TYPES[file.type];
    if (!ext) throw new Error("Use JPG, PNG, or WebP photos.");
    if (file.size > 8 * 1024 * 1024) throw new Error("Each photo must be under 8MB.");
    const name = `${crypto.randomUUID()}.${ext}`;
    await writeFile(path.join(/* turbopackIgnore: true */ dir, name), Buffer.from(await file.arrayBuffer()));
    urls.push(`/uploads/${name}`);
  }
  return urls;
}

export async function removeUploads(urls: string[]) {
  const dirs = [...new Set([uploadDir(), publicUploadDir()])];
  for (const url of urls) {
    if (!url.startsWith("/uploads/")) continue;
    const name = path.basename(url);
    for (const dir of dirs) {
      await unlink(path.join(/* turbopackIgnore: true */ dir, name)).catch(() => undefined);
    }
  }
}
