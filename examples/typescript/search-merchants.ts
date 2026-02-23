/**
 * Search Merchants
 *
 * Discover merchants by natural-language query or category.
 *
 * Run:
 *   tsx search-merchants.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // Search by natural-language query
  console.log('Searching for merchants: "grocery shop"');
  const groceryResults = await client.merchants.search({
    query: "grocery shop",
    size: 5,
  });
  console.log(`Found ${groceryResults.data?.length ?? 0} merchants`);
  for (const merchant of groceryResults.data ?? []) {
    console.log(
      `  ${merchant.name} — ${merchant.category} (rating: ${merchant.rating ?? "N/A"})`,
    );
  }

  // Search by category
  console.log('\nSearching by category: "Beauty & Wellness"');
  const beautyResults = await client.merchants.search({
    category: "Beauty & Wellness",
    size: 5,
  });
  console.log(`Found ${beautyResults.data?.length ?? 0} merchants`);
  for (const merchant of beautyResults.data ?? []) {
    console.log(`  ${merchant.name} — ${merchant.description ?? ""}`);
  }

  // Get merchant details
  if (groceryResults.data && groceryResults.data.length > 0) {
    const merchantId = groceryResults.data[0].id;
    console.log(`\nFetching details for merchant: ${merchantId}`);
    const details = await client.merchants.get(merchantId);
    console.log(`  Name: ${details.data.name}`);
    console.log(`  Capabilities: ${details.data.capabilities.join(", ")}`);
  }
}

main().catch(console.error);
