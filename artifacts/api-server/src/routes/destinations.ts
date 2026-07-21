import { Router } from "express";
import { db } from "@workspace/db";
import { destinationsTable } from "@workspace/db";
import { alertsTable } from "@workspace/db";
import { incidentsTable } from "@workspace/db";
import { eq, avg, count, sql } from "drizzle-orm";
import {
  CreateDestinationBody,
  GetDestinationParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const destinations = await db.select().from(destinationsTable).orderBy(destinationsTable.name);
  res.json(destinations.map((d) => ({
    ...d,
    safetyRating: d.safetyRating,
    createdAt: d.createdAt.toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateDestinationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [dest] = await db.insert(destinationsTable).values(parsed.data).returning();
  res.status(201).json({ ...dest, createdAt: dest.createdAt.toISOString() });
});

router.get("/summary", async (req, res) => {
  const destinations = await db.select().from(destinationsTable);
  const alertsCount = await db.select({ count: count() }).from(alertsTable).where(eq(alertsTable.isActive, true));
  const incidentsCount = await db.select({ count: count() }).from(incidentsTable);

  const byRiskLevel = { low: 0, moderate: 0, high: 0, extreme: 0 };
  let totalRating = 0;
  for (const d of destinations) {
    byRiskLevel[d.riskLevel]++;
    totalRating += d.safetyRating;
  }

  res.json({
    totalDestinations: destinations.length,
    avgSafetyRating: destinations.length > 0 ? Math.round((totalRating / destinations.length) * 10) / 10 : 0,
    byRiskLevel,
    totalAlerts: alertsCount[0]?.count ?? 0,
    totalIncidents: incidentsCount[0]?.count ?? 0,
  });
});

router.get("/:id", async (req, res) => {
  const parsed = GetDestinationParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [dest] = await db.select().from(destinationsTable).where(eq(destinationsTable.id, parsed.data.id));
  if (!dest) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json({ ...dest, createdAt: dest.createdAt.toISOString() });
});

export default router;
