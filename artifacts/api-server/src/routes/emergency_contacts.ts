import { Router } from "express";
import { db } from "@workspace/db";
import { emergencyContactsTable } from "@workspace/db";
import { CreateEmergencyContactBody } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const contacts = await db.select().from(emergencyContactsTable).orderBy(emergencyContactsTable.country);
  res.json(contacts.map((c) => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateEmergencyContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [contact] = await db.insert(emergencyContactsTable).values(parsed.data).returning();
  res.status(201).json({ ...contact, createdAt: contact.createdAt.toISOString() });
});

export default router;
