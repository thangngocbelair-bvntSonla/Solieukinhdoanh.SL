import { eq } from "drizzle-orm";
import { portalAccounts } from "../drizzle/schema";
import { getDb } from "../server/db";
import { hashPassword } from "../server/portal/credentials";

const code = process.env.PORTAL_ADMIN_CODE?.trim().toUpperCase();
const name = process.env.PORTAL_ADMIN_NAME?.trim();
const initialPassword = process.env.PORTAL_ADMIN_INITIAL_PASSWORD;

if (!code || !name || !initialPassword) {
  throw new Error("Set PORTAL_ADMIN_CODE, PORTAL_ADMIN_NAME and PORTAL_ADMIN_INITIAL_PASSWORD.");
}
if (initialPassword.length < 8 || initialPassword.length > 256) {
  throw new Error("Initial password length is invalid.");
}

const db = await getDb();
if (!db) throw new Error("Database is not available.");
const existing = await db.select({ id: portalAccounts.id }).from(portalAccounts)
  .where(eq(portalAccounts.code, code)).limit(1);
if (existing.length) {
  console.log("Bootstrap skipped: account already exists; existing credentials were not changed.");
  process.exit(0);
}

await db.insert(portalAccounts).values({
  code,
  displayName: name,
  role: "AD",
  passwordHash: await hashPassword(initialPassword),
  mustChangePassword: true,
  active: true,
});
console.log("Bootstrap completed: one active AD account created; password change is required at first use.");
process.exit(0);
