import { mkdir, writeFile, readFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

async function ensureUploadDir(subdir: string) {
  const dir = path.join(UPLOAD_DIR, subdir);
  await mkdir(dir, { recursive: true });
  return dir;
}

export async function uploadFile(
  eventId: string,
  file: Buffer,
  filename: string,
  _mimeType: string
): Promise<{ key: string; url: string }> {
  const ext = path.extname(filename) || ".bin";
  const key = `${eventId}/${randomUUID()}${ext}`;

  const dir = await ensureUploadDir(eventId);
  const filePath = path.join(dir, path.basename(key));
  await writeFile(filePath, file);

  return {
    key,
    url: `/api/files/${key}`,
  };
}

export async function getFile(key: string): Promise<Buffer | null> {
  try {
    const filePath = path.join(UPLOAD_DIR, key);
    return await readFile(filePath);
  } catch {
    return null;
  }
}

export async function deleteFile(key: string): Promise<void> {
  try {
    const filePath = path.join(UPLOAD_DIR, key);
    await unlink(filePath);
  } catch {
    // File may already be deleted
  }
}
