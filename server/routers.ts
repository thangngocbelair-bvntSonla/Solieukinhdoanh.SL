import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { parse as parseCookie } from "cookie";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { datasetFiles, datasetVersions, portalAccounts } from "../drizzle/schema";
import { getDb } from "./db";
import { changePortalPassword, createPortalSession, deletePortalSession, getPortalAccountByCode } from "./db";
import { PORTAL_SESSION_COOKIE } from "./_core/context";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { portalRoleProcedure, portalSessionProcedure, publicProcedure, router } from "./_core/trpc";
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from "./portal/credentials";
import { normalizeLoginCode } from "./portal/access";

const PORTAL_SESSION_MS = 7 * 24 * 60 * 60 * 1000;

function portalCookieOptions(req: Parameters<typeof getSessionCookieOptions>[0]) {
  const localHttp = req.hostname === "localhost" || req.hostname === "127.0.0.1";
  return {
    httpOnly: true,
    path: "/",
    secure: !localHttp,
    sameSite: localHttp ? "lax" as const : "none" as const,
    maxAge: PORTAL_SESSION_MS,
  };
}

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  portalAuth: router({
    login: publicProcedure.input(z.object({
      code: z.string().trim().min(1).max(64),
      password: z.string().min(1).max(256),
    })).mutation(async ({ ctx, input }) => {
      const account = await getPortalAccountByCode(normalizeLoginCode(input.code));
      const valid = account?.active && await verifyPassword(input.password, account.passwordHash);
      if (!account || !account.active || !valid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Mã đăng nhập hoặc mật khẩu không đúng." });
      }
      const token = createSessionToken();
      await createPortalSession(account.id, hashSessionToken(token), new Date(Date.now() + PORTAL_SESSION_MS));
      ctx.res.cookie(PORTAL_SESSION_COOKIE, token, portalCookieOptions(ctx.req));
      return { success: true, mustChangePassword: account.mustChangePassword };
    }),
    me: publicProcedure.query(({ ctx }) => ctx.portalUser),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      const token = parseCookie(ctx.req.headers.cookie ?? "")[PORTAL_SESSION_COOKIE];
      if (token) await deletePortalSession(hashSessionToken(token));
      ctx.res.clearCookie(PORTAL_SESSION_COOKIE, { ...portalCookieOptions(ctx.req), maxAge: 0 });
      return { success: true } as const;
    }),
    changePassword: portalSessionProcedure.input(z.object({
      currentPassword: z.string().min(1).max(256),
      newPassword: z.string().min(12).max(256),
    })).mutation(async ({ ctx, input }) => {
      const account = await getPortalAccountByCode(ctx.portalUser.code);
      if (!account || !account.active || !(await verifyPassword(input.currentPassword, account.passwordHash))) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Mật khẩu hiện tại không đúng." });
      }
      if (input.currentPassword === input.newPassword) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Mật khẩu mới phải khác mật khẩu hiện tại." });
      }
      await changePortalPassword(account.id, await hashPassword(input.newPassword));
      return { success: true } as const;
    }),
  }),

  sourceData: router({
    status: portalRoleProcedure("AD").query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Cơ sở dữ liệu tạm thời không sẵn sàng." });
      const [active] = await db.select().from(datasetVersions).where(eq(datasetVersions.status, "active")).orderBy(desc(datasetVersions.activatedAt)).limit(1);
      const [draft] = await db.select().from(datasetVersions).where(and(eq(datasetVersions.status, "staging"), eq(datasetVersions.createdBy, ctx.portalUser.accountId))).orderBy(desc(datasetVersions.createdAt)).limit(1);
      const [activeOwner] = active ? await db.select({ name: portalAccounts.displayName, code: portalAccounts.code }).from(portalAccounts).where(eq(portalAccounts.id, active.createdBy)).limit(1) : [];
      const activeFiles = active ? await db.select({ kind: datasetFiles.kind, fileName: datasetFiles.fileName, sizeBytes: datasetFiles.sizeBytes, createdAt: datasetFiles.createdAt }).from(datasetFiles).where(eq(datasetFiles.versionId, active.id)) : [];
      const draftFiles = draft ? await db.select({ kind: datasetFiles.kind, fileName: datasetFiles.fileName, sizeBytes: datasetFiles.sizeBytes, createdAt: datasetFiles.createdAt }).from(datasetFiles).where(eq(datasetFiles.versionId, draft.id)) : [];
      const archived = await db.select({ id: datasetVersions.id, activatedAt: datasetVersions.activatedAt, createdBy: datasetVersions.createdBy, ownerName: portalAccounts.displayName, ownerCode: portalAccounts.code }).from(datasetVersions)
        .leftJoin(portalAccounts, eq(datasetVersions.createdBy, portalAccounts.id)).where(eq(datasetVersions.status, "archived")).orderBy(desc(datasetVersions.activatedAt)).limit(20);
      const history = await Promise.all(archived.map(async version => ({
        id: version.id,
        activatedAt: version.activatedAt,
        ownerName: version.ownerName,
        ownerCode: version.ownerCode,
        files: await db.select({ kind: datasetFiles.kind, fileName: datasetFiles.fileName, sizeBytes: datasetFiles.sizeBytes }).from(datasetFiles).where(eq(datasetFiles.versionId, version.id)),
      })));
      return { active: active ? { id: active.id, activatedAt: active.activatedAt, owner: activeOwner ?? null, files: activeFiles } : null, draft: draft ? { id: draft.id, createdAt: draft.createdAt, files: draftFiles } : null, history };
    }),
    createDraft: portalRoleProcedure("AD").mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Cơ sở dữ liệu tạm thời không sẵn sàng." });
      const [existing] = await db.select({ id: datasetVersions.id }).from(datasetVersions)
        .where(and(eq(datasetVersions.status, "staging"), eq(datasetVersions.createdBy, ctx.portalUser.accountId)))
        .orderBy(desc(datasetVersions.createdAt)).limit(1);
      if (existing) return { versionId: existing.id };
      await db.insert(datasetVersions).values({ status: "staging", createdBy: ctx.portalUser.accountId });
      const [created] = await db.select({ id: datasetVersions.id }).from(datasetVersions)
        .where(and(eq(datasetVersions.status, "staging"), eq(datasetVersions.createdBy, ctx.portalUser.accountId)))
        .orderBy(desc(datasetVersions.createdAt)).limit(1);
      if (!created) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Không tạo được bản nháp dữ liệu." });
      return { versionId: created.id };
    }),
    activateDraft: portalRoleProcedure("AD").input(z.object({ versionId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Cơ sở dữ liệu tạm thời không sẵn sàng." });
      await db.transaction(async tx => {
        const [draft] = await tx.select().from(datasetVersions).where(and(eq(datasetVersions.id, input.versionId), eq(datasetVersions.status, "staging"), eq(datasetVersions.createdBy, ctx.portalUser.accountId))).limit(1);
        if (!draft) throw new TRPCError({ code: "NOT_FOUND", message: "Không tìm thấy bộ dữ liệu nháp." });
        const files = await tx.select({ kind: datasetFiles.kind }).from(datasetFiles).where(eq(datasetFiles.versionId, draft.id));
        const kinds = new Set(files.map(file => file.kind));
        if (["APM01", "BC02", "KPI04"].some(kind => !kinds.has(kind as typeof files[number]["kind"]))) {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Cần tải đủ APM01, BC02 và KPI04 trước khi áp dụng." });
        }
        await tx.update(datasetVersions).set({ status: "archived" }).where(eq(datasetVersions.status, "active"));
        await tx.update(datasetVersions).set({ status: "active", activatedAt: new Date() }).where(eq(datasetVersions.id, draft.id));
      });
      return { success: true } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
