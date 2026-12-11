import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { canAccessModule, type ForecastModule, type PortalRole } from "../portal/access";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

const requirePortalUser = t.middleware(async ({ ctx, next }) => {
  if (!ctx.portalUser) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Cần đăng nhập cổng nghiệp vụ." });
  }
  return next({ ctx: { ...ctx, portalUser: ctx.portalUser } });
});

export const portalSessionProcedure = t.procedure.use(requirePortalUser);

const requireChangedPassword = t.middleware(async ({ ctx, next }) => {
  if (ctx.portalUser?.mustChangePassword) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Bạn cần đổi mật khẩu trước khi tiếp tục.", cause: { reason: "PASSWORD_CHANGE_REQUIRED" } });
  }
  return next({ ctx: { ...ctx, portalUser: ctx.portalUser! } });
});

export const portalProcedure = portalSessionProcedure.use(requireChangedPassword);
export const portalReadyProcedure = portalProcedure;

export function portalRoleProcedure(...roles: PortalRole[]) {
  return portalReadyProcedure.use(
    t.middleware(async ({ ctx, next }) => {
      if (!ctx.portalUser || !roles.includes(ctx.portalUser.role)) {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }
      return next({ ctx: { ...ctx, portalUser: ctx.portalUser } });
    }),
  );
}

export function portalModuleProcedure(module: ForecastModule) {
  return portalReadyProcedure.use(
    t.middleware(async ({ ctx, next }) => {
      if (!ctx.portalUser || !canAccessModule(ctx.portalUser.role, module)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Bạn không được cấp quyền dùng công cụ này." });
      }
      return next({ ctx: { ...ctx, portalUser: ctx.portalUser } });
    }),
  );
}

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);
