import { readFile } from "fs/promises";
import path from "path";
import { publicUploadDir, uploadDir } from "@/lib/paths";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params;
  if (!/^[A-Za-z0-9._-]+$/.test(name) || name.startsWith(".")) {
    return new Response("Not found.", { status: 404 });
  }

  const ext = path.extname(name).toLowerCase();
  const type = TYPES[ext];
  if (!type) return new Response("Not found.", { status: 404 });

  const dirs = [...new Set([uploadDir(), publicUploadDir()])];
  for (const dir of dirs) {
    try {
      const body = await readFile(path.join(/* turbopackIgnore: true */ dir, name));
      return new Response(body, {
        headers: {
          "Content-Type": type,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  return new Response("Not found.", { status: 404 });
}
