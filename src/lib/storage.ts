import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { put } from "@vercel/blob";

export type StoredEvidenceFile = {
  storageKey: string;
  storageAdapter: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  checksum: string;
};

const supportedAdapters = new Set(["filesystem", "vercel-blob"]);

export async function storeEvidenceFile(file: File, submissionId: string): Promise<StoredEvidenceFile> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const adapter = process.env.REGPULSE_STORAGE_ADAPTER ?? "filesystem";

  if (!supportedAdapters.has(adapter)) {
    throw new Error(`Unsupported evidence storage adapter: ${adapter}`);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageKey = `${submissionId}/${randomUUID()}-${safeName}`;
  const checksum = await crypto.subtle.digest("SHA-256", bytes).then((hash) => Buffer.from(hash).toString("hex"));
  const contentType = file.type || "application/octet-stream";

  if (adapter === "filesystem") {
    const root = process.env.REGPULSE_EVIDENCE_STORAGE_PATH ?? path.join(process.cwd(), ".regpulse-evidence");
    const target = path.join(root, storageKey);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, bytes);
    return { storageKey, storageAdapter: adapter, fileName: safeName, contentType, fileSize: bytes.length, checksum };
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is required when REGPULSE_STORAGE_ADAPTER=vercel-blob.");
  }

  const blob = await put(storageKey, bytes, {
    access: "private",
    contentType,
    addRandomSuffix: false,
  });

  return { storageKey: blob.pathname, storageAdapter: adapter, fileName: safeName, contentType, fileSize: bytes.length, checksum };
}