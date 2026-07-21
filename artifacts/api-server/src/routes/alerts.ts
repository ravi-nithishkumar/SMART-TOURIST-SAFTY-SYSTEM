import { Router } from "express";
import { db } from "@workspace/db";
import { alertsTable, destinationsTable } from "@workspace/db";
import { eq, and, gte } from "drizzle-orm";
import { CreateAlertBody } from "@workspace/api-zod";

const router = Router();

async function withDestinationName(alert: typeof alertsTable.$inferSelect) {
  const [dest] = await db.select({ name: destinationsTable.name }).from(destinationsTable).where(eq(destinationsTable.id, alert.destinationId));
  return {
    ...alert,
    destinationName: dest?.name ?? "Unknown",
    createdAt: alert.createdAt.toISOString(),
    expiresAt: alert.expiresAt?.toISOString() ?? null,
  };
}

router.get("/", async (req, res) => {
  const alerts = await db.select().from(alertsTable).orderBy(alertsTable.createdAt);
  const destinations = await db.select().from(destinationsTable);
  const destMap = new Map(destinations.map((d) => [d.id, d.name]));
  res.json(alerts.map((a) => ({
    ...a,
    destinationName: destMap.get(a.destinationId) ?? "Unknown",
    createdAt: a.createdAt.toISOString(),
    expiresAt: a.expiresAt?.toISOString() ?? null,
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateAlertBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const insertData: typeof alertsTable.$inferInsert = {
    title: parsed.data.title,
    description: parsed.data.description,
    severity: parsed.data.severity,
    destinationId: parsed.data.destinationId,
    isActive: true,
    expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : undefined,
  };
  const [alert] = await db.insert(alertsTable).values(insertData).returning();
  const result = await withDestinationName(alert);
  res.status(201).json(result);
});

router.get("/recent", async (req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const alerts = await db.select().from(alertsTable).where(
    and(eq(alertsTable.isActive, true), gte(alertsTable.createdAt, sevenDaysAgo))
  ).orderBy(alertsTable.createdAt);
  const destinations = await db.select().from(destinationsTable);
  const destMap = new Map(destinations.map((d) => [d.id, d.name]));
  res.json(alerts.map((a) => ({
    ...a,
    destinationName: destMap.get(a.destinationId) ?? "Unknown",
    createdAt: a.createdAt.toISOString(),
    expiresAt: a.expiresAt?.toISOString() ?? null,
  })));
});

export default router;
