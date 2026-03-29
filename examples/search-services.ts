/**
 * Search Services
 *
 * Demonstrates filter-based search and agentic prompt extraction for services.
 *
 * Run:
 *   tsx search-services.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // ── Filter-based search ─────────────────────────────────

  console.log("=== Filter-based Search ===\n");

  console.log('Searching for services: "wedding hairstylist"');
  const results = await client.checkout.services.search({
    query: "wedding hairstylist",
    size: 5,
  });
  console.log(`Found ${results.data?.length ?? 0} services`);
  for (const service of results.data ?? []) {
    console.log(
      `  ${service.name} — ${service.price.amount} ${service.price.currency} (${service.available ? "Available" : "Unavailable"})`,
    );
    if (service.duration) {
      console.log(`    Duration: ${service.duration}`);
    }
  }

  // ── Agentic prompt extraction ───────────────────────────

  console.log("\n=== Agentic Prompt Extraction ===\n");

  console.log("Extracting services from natural-language prompt...");
  const extracted = await client.checkout.services.extract({
    prompt:
      "I need a wedding hairstylist and makeup artist for a bride and " +
      "4 bridesmaids on June 15th. Also looking for a photographer " +
      "who specialises in outdoor ceremonies.",
    max_tokens: 65536,
    category: "Wedding",
  });
  console.log(`Extracted ${extracted.data?.length ?? 0} services`);
  for (const service of extracted.data ?? []) {
    console.log(
      `  ${service.name} — ${service.price.amount} ${service.price.currency} (${service.available ? "Available" : "Unavailable"})`,
    );
  }

  // Get service details with time slots
  if (extracted.data && extracted.data.length > 0) {
    const serviceId = extracted.data[0].id;
    console.log(`\nService details for: ${serviceId}`);
    const details = await client.checkout.services.get(serviceId);
    console.log(`  Name: ${details.data.name}`);
    console.log(`  Type: ${details.data.service_type}`);
    if (details.data.available_slots?.length) {
      console.log(`  Available slots: ${details.data.available_slots.length}`);
      for (const slot of details.data.available_slots.slice(0, 3)) {
        console.log(`    ${slot.start_time} - ${slot.end_time}`);
      }
    }
  }
}

main().catch(console.error);
