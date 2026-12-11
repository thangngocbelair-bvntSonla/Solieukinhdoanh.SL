import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, char, index, unique } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const portalAccounts = mysqlTable("portal_accounts", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 64 }).notNull().unique(),
  displayName: varchar("displayName", { length: 191 }).notNull(),
  role: mysqlEnum("role", ["AD", "TB", "TN", "TVV", "GUEST"]).notNull(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  mustChangePassword: boolean("mustChangePassword").default(true).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const portalSessions = mysqlTable("portal_sessions", {
  id: int("id").autoincrement().primaryKey(),
  accountId: int("accountId").notNull(),
  tokenHash: char("tokenHash", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [index("portal_sessions_account_idx").on(table.accountId)]);

export type PortalAccount = typeof portalAccounts.$inferSelect;

export const datasetVersions = mysqlTable("dataset_versions", {
  id: int("id").autoincrement().primaryKey(),
  status: mysqlEnum("status", ["staging", "active", "archived"]).default("staging").notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  activatedAt: timestamp("activatedAt"),
}, table => [index("dataset_versions_status_idx").on(table.status)]);

export const datasetFiles = mysqlTable("dataset_files", {
  id: int("id").autoincrement().primaryKey(),
  versionId: int("versionId").notNull(),
  kind: mysqlEnum("kind", ["APM01", "BC02", "KPI04"]).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  objectKey: varchar("objectKey", { length: 512 }).notNull().unique(),
  sizeBytes: int("sizeBytes").notNull(),
  contentType: varchar("contentType", { length: 127 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  index("dataset_files_version_idx").on(table.versionId),
  unique("dataset_files_version_kind_unique").on(table.versionId, table.kind),
]);
