import express, { type Express } from "express";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { datasetFiles, datasetVersions } from "../../drizzle/schema";
import { createContext } from "../_core/context";
import { uploadPrivateObject } from "./storage";

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const FILE_TYPES = new Set(["APM01", "BC02", "KPI04"]);

function safeName(raw: string): string | null {
  let decoded: string;
  try { decoded = decodeURIComponent(raw); } catch { return null; }
  const base = decoded.split(/[\\/]/).pop()?.trim() ?? "";
  if (!base || base.length > 255 || /[\x00-\x1f\x7f]/.test(base)) return null;
  return base;
}

function validateWorkbook(name: string, body: Buffer): { extension: "xlsx" | "xls"; contentType: string } | null {
  const extension = name.toLowerCase().split(".").pop();
  if (extension === "xlsx" && body.length >= 4 && body[0] === 0x50 && body[1] === 0x4b) {
    return { extension, contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
  }
  if (extension === "xls" && body.length >= 8 && body.subarray(0, 8).equals(Buffer.from([0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1]))) {
    return { extension, contentType: "application/vnd.ms-excel" };
  }
  return null;
}

export function registerDataRoutes(app: Express) {
  app.put("/api/data/upload/:versionId/:kind", express.raw({ type: "application/octet-stream", limit: MAX_FILE_BYTES }), async (req, res) => {
    try {
      const ctx = await createContext({ req, res } as never);
      if (!ctx.portalUser) return res.status(401).json({ error: "UNAUTHORIZED" });
      if (ctx.portalUser.role !== "AD" || ctx.portalUser.mustChangePassword) return res.status(403).json({ error: "FORBIDDEN" });
      const kind = String(req.params.kind);
      const versionId = Number(req.params.versionId);
      const name = safeName(String(req.headers["x-file-name"] ?? ""));
      const body = req.body;
      if (!FILE_TYPES.has(kind) || !Number.isSafeInteger(versionId) || versionId < 1 || !name || !Buffer.isBuffer(body)) {
        return res.status(400).json({ error: "INVALID_UPLOAD" });
      }
      if (body.byteLength < 8 || body.byteLength > MAX_FILE_BYTES) return res.status(413).json({ error: "FILE_SIZE_INVALID" });
      const workbook = validateWorkbook(name, body);
      if (!workbook) return res.status(415).json({ error: "FILE_CONTENT_INVALID" });
      const db = await getDb();
      if (!db) return res.status(503).json({ error: "DATABASE_UNAVAILABLE" });
      const [version] = await db.select({ id: datasetVersions.id, createdBy: datasetVersions.createdBy, status: datasetVersions.status })
        .from(datasetVersions).where(eq(datasetVersions.id, versionId)).limit(1);
      if (!version || version.status !== "staging" || version.createdBy !== ctx.portalUser.accountId) {
        return res.status(404).json({ error: "DRAFT_NOT_FOUND" });
      }
      const storageKey = `private/datasets/${versionId}/${kind.toLowerCase()}/${randomUUID()}.${workbook.extension}`;
      await uploadPrivateObject(storageKey, body, workbook.contentType);
      await db.insert(datasetFiles).values({
        versionId,
        kind: kind as "APM01" | "BC02" | "KPI04",
        fileName: name,
        objectKey: storageKey,
        sizeBytes: body.byteLength,
        contentType: workbook.contentType,
      }).onDuplicateKeyUpdate({ set: {
        fileName: name,
        objectKey: storageKey,
        sizeBytes: body.byteLength,
        contentType: workbook.contentType,
        createdAt: new Date(),
      } });
      return res.status(201).json({ success: true, kind, fileName: name, sizeBytes: body.byteLength });
    } catch (error) {
      console.error("[DataUpload] Failed:", error instanceof Error ? error.message : "unknown error");
      return res.status(500).json({ error: "UPLOAD_FAILED" });
    }
  });
}
