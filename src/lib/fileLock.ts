import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

/**
 * Safe read-modify-write for the JSON files this site keeps its records in.
 *
 * Two problems, two halves. Reading a file, changing it and writing it back
 * loses whatever another request wrote in between, so work on the same file is
 * queued. And a plain writeFile truncates first, so anyone reading midway gets
 * half a document, and a crash midway leaves one behind; writing to a
 * temporary file and renaming it over the original means a reader sees the old
 * version or the new one and never a piece of either.
 *
 * The queue lives on globalThis because each route is bundled separately, and
 * a module-level Map would give every route a queue of its own.
 */

const globalStore = globalThis as unknown as { __lpFileLocks?: Map<string, Promise<unknown>> };
const locks = (globalStore.__lpFileLocks ??= new Map<string, Promise<unknown>>());

export async function withFileLock<T>(key: string, work: () => Promise<T>): Promise<T> {
  const previous = locks.get(key) ?? Promise.resolve();
  const run = previous.then(work, work);
  const settled = run.then(
    () => undefined,
    () => undefined,
  );
  locks.set(key, settled);
  try {
    return await run;
  } finally {
    if (locks.get(key) === settled) locks.delete(key);
  }
}

export async function writeFileAtomic(file: string, data: string | Buffer): Promise<void> {
  const tmp = path.join(
    path.dirname(file),
    `.${path.basename(file)}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`,
  );
  try {
    await fs.writeFile(tmp, data);
    await fs.rename(tmp, file);
  } catch (err) {
    await fs.rm(tmp, { force: true }).catch(() => {});
    throw err;
  }
}
