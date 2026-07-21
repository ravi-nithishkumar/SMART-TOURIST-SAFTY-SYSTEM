import {
  db,
  pool,
  destinationsTable,
  alertsTable,
  incidentsTable,
  emergencyContactsTable,
  safetyTipsTable,
} from "@workspace/db";
import {
  destinations,
  alerts,
  incidents,
  emergencyContacts,
  tips,
} from "./seed-data.js";

async function main() {
  console.log("Clearing existing data...");
  await pool.query(
    "TRUNCATE TABLE incidents, alerts, safety_tips, emergency_contacts, destinations RESTART IDENTITY CASCADE",
  );

  console.log(`Seeding ${destinations.length} destinations...`);
  const insertedDestinations = await db
    .insert(destinationsTable)
    .values(destinations)
    .returning({ id: destinationsTable.id, name: destinationsTable.name });

  const destIdByName = new Map(insertedDestinations.map((d) => [d.name, d.id]));

  console.log(`Seeding ${alerts.length} alerts...`);
  await db.insert(alertsTable).values(
    alerts.map((alert) => {
      const destinationId = destIdByName.get(alert.destinationName);
      if (!destinationId) {
        throw new Error(`Unknown destination for alert: ${alert.destinationName}`);
      }
      return {
        title: alert.title,
        description: alert.description,
        severity: alert.severity,
        destinationId,
        isActive: true,
      };
    }),
  );

  console.log(`Seeding ${incidents.length} incidents...`);
  await db.insert(incidentsTable).values(
    incidents.map((incident) => {
      const destinationId = destIdByName.get(incident.destinationName);
      if (!destinationId) {
        throw new Error(`Unknown destination for incident: ${incident.destinationName}`);
      }
      return {
        title: incident.title,
        description: incident.description,
        incidentType: incident.incidentType,
        destinationId,
        reporterName: incident.reporterName,
        status: incident.status,
      };
    }),
  );

  console.log(`Seeding ${emergencyContacts.length} emergency contacts...`);
  await db.insert(emergencyContactsTable).values(emergencyContacts);

  console.log(`Seeding ${tips.length} safety tips...`);
  await db.insert(safetyTipsTable).values(tips);

  console.log("Seed complete!");
  console.log(`  Destinations: ${insertedDestinations.length}`);
  console.log(`  Alerts: ${alerts.length}`);
  console.log(`  Incidents: ${incidents.length}`);
  console.log(`  Emergency contacts: ${emergencyContacts.length}`);
  console.log(`  Safety tips: ${tips.length}`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
