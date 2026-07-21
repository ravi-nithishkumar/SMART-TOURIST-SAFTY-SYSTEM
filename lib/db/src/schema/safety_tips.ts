import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tipCategoryEnum = pgEnum("tip_category", [
  "general",
  "transportation",
  "accommodation",
  "health",
  "money",
  "communication",
  "cultural",
  "emergency",
]);

export const safetyTipsTable = pgTable("safety_tips", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: tipCategoryEnum("category").notNull(),
  destinationId: integer("destination_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSafetyTipSchema = createInsertSchema(safetyTipsTable).omit({ id: true, createdAt: true });
export type InsertSafetyTip = z.infer<typeof insertSafetyTipSchema>;
export type SafetyTip = typeof safetyTipsTable.$inferSelect;
