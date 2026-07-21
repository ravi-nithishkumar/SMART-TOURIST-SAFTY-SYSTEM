import { Router } from "express";
import { db } from "@workspace/db";
import { incidentsTable, destinationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateIncidentBody, GetIncidentParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const incidents = await db.select().from(incidentsTable).orderBy(incidentsTable.reportedAt);
  const destinations = await db.select().from(destinationsTable);
  const destMap = new Map(destinations.map((d) => [d.id, d.name]));
  res.json(incidents.map((i) => ({
    ...i,
    destinationName: destMap.get(i.destinationId) ?? "Unknown",
    reportedAt: i.reportedAt.toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateIncidentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [incident] = await db.insert(incidentsTable).values({
    ...parsed.data,
    status: "pending",
  }).returning();
  const [dest] = await db.select({ name: destinationsTable.name }).from(destinationsTable).where(eq(destinationsTable.id, incident.destinationId));
  res.status(201).json({
    ...incident,
    destinationName: dest?.name ?? "Unknown",
    reportedAt: incident.reportedAt.toISOString(),
  });
});

router.get("/stats", async (req, res) => {
  const incidents = await db.select().from(incidentsTable);
  const destinations = await db.select().from(destinationsTable);
  const destMap = new Map(destinations.map((d) => [d.id, d.name]));

  const byTypeMap = new Map<string, number>();
  const byDestMap = new Map<string, number>();

  for (const inc of incidents) {
    byTypeMap.set(inc.incidentType, (byTypeMap.get(inc.incidentType) ?? 0) + 1);
    const destName = destMap.get(inc.destinationId) ?? "Unknown";
    byDestMap.set(destName, (byDestMap.get(destName) ?? 0) + 1);
  }

  res.json({
    total: incidents.length,
    byType: Array.from(byTypeMap.entries()).map(([type, count]) => ({ type, count })),
    byDestination: Array.from(byDestMap.entries()).map(([destinationName, count]) => ({ destinationName, count })),
  });
});

router.get("/:id", async (req, res) => {
  const parsed = GetIncidentParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [incident] = await db.select().from(incidentsTable).where(eq(incidentsTable.id, parsed.data.id));
  if (!incident) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const [dest] = await db.select({ name: destinationsTable.name }).from(destinationsTable).where(eq(destinationsTable.id, incident.destinationId));
  res.json({
    ...incident,
    destinationName: dest?.name ?? "Unknown",
    reportedAt: incident.reportedAt.toISOString(),
  });
});

export default router;
