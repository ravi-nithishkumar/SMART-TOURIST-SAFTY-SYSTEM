import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const incidentTypeEnum = pgEnum("incident_type", [
  "theft",
  "assault",
  "scam",
  "natural-disaster",
  "health",
  "traffic",
  "terrorism",
  "other",
]);

export const incidentStatusEnum = pgEnum("incident_status", [
  "pending",
  "verified",
  "resolved",
  "dismissed",
]);

export const incidentsTable = pgTable("incidents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  incidentType: incidentTypeEnum("incident_type").notNull(),
  destinationId: integer("destination_id").notNull(),
  reporterName: text("reporter_name"),
  status: incidentStatusEnum("status").notNull().default("pending"),
  reportedAt: timestamp("reported_at").defaultNow().notNull(),
});

export const insertIncidentSchema = createInsertSchema(incidentsTable).omit({ id: true, reportedAt: true, status: true });
export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type Incident = typeof incidentsTable.$inferSelect;
