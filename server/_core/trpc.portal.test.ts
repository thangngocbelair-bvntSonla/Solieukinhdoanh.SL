import { describe, expect, it } from "vitest";
import { TRPCError } from "@trpc/server";
import type { TrpcContext } from "./context";
import { portalModuleProcedure, portalRoleProcedure, portalSessionProcedure, router } from "./trpc";
import { appRouter } from "../routers";

const testRouter = router({
  tb: portalModuleProcedure("TB").query(({ ctx }) => ctx.portalUser.code),
  admin: portalRoleProcedure("AD").query(({ ctx }) => ctx.portalUser.code),
  changePassword: portalSessionProcedure.query(({ ctx }) => ctx.portalUser.mustChangePassword),
});

function context(role: "AD" | "TB" | "TN" | "TVV" | "GUEST" | null, mustChangePassword = false): TrpcContext {
  return {
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
    user: null,
    portalUser: role ? {
      accountId: 7,
      code: "TEST001",
      name: "Tài khoản kiểm thử",
      role,
      mustChangePassword,
    } : null,
  };
}

describe("portal tRPC authorization middleware", () => {
  it("rejects requests without a portal session", async () => {
    await expect(testRouter.createCaller(context(null)).tb()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("allows TB access to the TB forecast", async () => {
    await expect(testRouter.createCaller(context("TB")).tb()).resolves.toBe("TEST001");
  });

  it("denies TN access to the TB forecast", async () => {
    await expect(testRouter.createCaller(context("TN")).tb()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("reserves account administration for AD", async () => {
    await expect(testRouter.createCaller(context("GUEST")).admin()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(testRouter.createCaller(context("AD")).admin()).resolves.toBe("TEST001");
  });

  it("restricts source dataset administration to a ready AD account", async () => {
    await expect(appRouter.createCaller(context("TN")).sourceData.status()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(appRouter.createCaller(context("AD", true)).sourceData.status()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("requires password change before protected work but permits the change flow", async () => {
    await expect(testRouter.createCaller(context("AD", true)).tb()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(testRouter.createCaller(context("AD", true)).changePassword()).resolves.toBe(true);
  });
});
