import { Router } from "express";
import { db } from "@workspace/db";
import { safetyTipsTable } from "@workspace/db";
import { CreateTipBody } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const tips = await db.select().from(safetyTipsTable).orderBy(safetyTipsTable.category);
  res.json(tips.map((t) => ({
    ...t,
    createdAt: t.createdAt.toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateTipBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [tip] = await db.insert(safetyTipsTable).values(parsed.data).returning();
  res.status(201).json({ ...tip, createdAt: tip.createdAt.toISOString() });
});

export default router;
