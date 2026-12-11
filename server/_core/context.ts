import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { parse } from "cookie";
import { getPortalAccountBySessionHash } from "../db";
import { hashSessionToken } from "../portal/credentials";
import type { PortalRole } from "../portal/access";
import { sdk } from "./sdk";

export type PortalIdentity = {
  accountId: number;
  code: string;
  name: string;
  role: PortalRole;
  mustChangePassword: boolean;
};

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  portalUser: PortalIdentity | null;
};

export const PORTAL_SESSION_COOKIE = "bvnt_portal_session";

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;
  let portalUser: PortalIdentity | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  try {
    const token = parse(opts.req.headers.cookie ?? "")[PORTAL_SESSION_COOKIE];
    if (token) {
      const account = await getPortalAccountBySessionHash(hashSessionToken(token));
      if (account) {
        portalUser = {
          accountId: account.id,
          code: account.code,
          name: account.displayName,
          role: account.role,
          mustChangePassword: account.mustChangePassword,
        };
      }
    }
  } catch (error) {
    console.warn("[PortalAuth] Session lookup unavailable:", error instanceof Error ? error.message : "unknown error");
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    portalUser,
  };
}
