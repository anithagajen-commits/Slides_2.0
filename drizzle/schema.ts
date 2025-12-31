import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, longtext, boolean } from "drizzle-orm/mysql-core";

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

// Presentations table
export const presentations = mysqlTable("presentations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  inputType: mysqlEnum("inputType", ["voice", "text", "file"]).notNull(),
  inputContent: longtext("inputContent"),
  slideCount: int("slideCount").default(0),
  status: mysqlEnum("status", ["draft", "generated", "published"]).default("draft"),
  templateId: int("templateId"),
  sharePointUrl: varchar("sharePointUrl", { length: 500 }),
  downloadUrl: varchar("downloadUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Presentation = typeof presentations.$inferSelect;
export type InsertPresentation = typeof presentations.$inferInsert;

// Slides table
export const slides = mysqlTable("slides", {
  id: int("id").autoincrement().primaryKey(),
  presentationId: int("presentationId").notNull(),
  slideNumber: int("slideNumber").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: longtext("content"),
  notes: longtext("notes"),
  layout: varchar("layout", { length: 50 }).default("title-content"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Slide = typeof slides.$inferSelect;
export type InsertSlide = typeof slides.$inferInsert;

// Templates table
export const templates = mysqlTable("templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  fileUrl: varchar("fileUrl", { length: 500 }).notNull(),
  fileKey: varchar("fileKey", { length: 255 }).notNull(),
  uploadedBy: int("uploadedBy").notNull(),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Template = typeof templates.$inferSelect;
export type InsertTemplate = typeof templates.$inferInsert;

// Shares table (for tracking email and SharePoint shares)
export const shares = mysqlTable("shares", {
  id: int("id").autoincrement().primaryKey(),
  presentationId: int("presentationId").notNull(),
  sharedBy: int("sharedBy").notNull(),
  sharedWith: varchar("sharedWith", { length: 255 }),
  shareType: mysqlEnum("shareType", ["email", "sharepoint", "link"]).notNull(),
  message: text("message"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Share = typeof shares.$inferSelect;
export type InsertShare = typeof shares.$inferInsert;