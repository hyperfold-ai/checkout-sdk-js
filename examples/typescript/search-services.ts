/**
 * Search Services
 *
 * Browse services across the marketplace or from specific merchants.
 *
 * Run:
 *   tsx search-services.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // Search for services
  console.log('Searching for services: "wedding hairstylist"');
  const results = await client.services.search({
    query: "wedding hairstylist",
    size: 5,
  });
  console.log(`Found ${results.data?.length ?? 0} services`);
  for (const service of results.data ?? []) {
    console.log(
      `  ${service.name} — ${service.price} ${service.currency} (${service.available ? "Available" : "Unavailable"})`,
    );
    if (service.duration) {
      console.log(`    Duration: ${service.duration}`);
    }
  }

  // Get service details with time slots
  if (results.data && results.data.length > 0) {
    const serviceId = results.data[0].id;
    console.log(`\nService details for: ${serviceId}`);
    const details = await client.services.get(serviceId);
    console.log(`  Name: ${details.data.name}`);
    console.log(`  Type: ${details.data.serviceType}`);
    if (details.data.availableSlots?.length) {
      console.log(`  Available slots: ${details.data.availableSlots.length}`);
      for (const slot of details.data.availableSlots.slice(0, 3)) {
        console.log(`    ${slot.startTime} - ${slot.endTime}`);
      }
    }
  }
}

main().catch(console.error);
