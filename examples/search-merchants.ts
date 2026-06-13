/**
 * Search Merchants
 *
 * Demonstrates filter-based search and agentic prompt extraction for merchants.
 *
 * Run:
 *   tsx search-merchants.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // ── Filter-based search ─────────────────────────────────

  console.log("=== Filter-based Search ===\n");

  console.log('Searching for merchants: "grocery shop"');
  const groceryResults = await client.checkout.merchants.search({
    query: "grocery shop",
    size: 5,
  });
  console.log(`Found ${groceryResults.data?.length ?? 0} merchants`);
  for (const merchant of groceryResults.data ?? []) {
    console.log(
      `  ${merchant.name} — ${merchant.category} (rating: ${merchant.rating ?? "N/A"})`,
    );
  }

  console.log('\nSearching by category: "Beauty & Wellness"');
  const beautyResults = await client.checkout.merchants.search({
    category: "Beauty & Wellness",
    size: 5,
  });
  console.log(`Found ${beautyResults.data?.length ?? 0} merchants`);
  for (const merchant of beautyResults.data ?? []) {
    console.log(`  ${merchant.name} — ${merchant.description ?? ""}`);
  }

  // ── Agentic prompt extraction ───────────────────────────

  console.log("\n=== Agentic Prompt Extraction ===\n");

  console.log("Extracting merchants from natural-language prompt...");
  const extracted = await client.checkout.merchants.extract({
    prompt:
      "I'm planning a dinner party and need a good butcher shop, " +
      "a wine merchant, and a florist, all ideally in central London.",
    max_tokens: 65536,
  });
  console.log(`Extracted ${extracted.data?.length ?? 0} merchants`);
  for (const merchant of extracted.data ?? []) {
    console.log(
      `  ${merchant.name} — ${merchant.category} (rating: ${merchant.rating ?? "N/A"})`,
    );
  }

  // Get merchant details
  if (extracted.data && extracted.data.length > 0) {
    const merchantId = extracted.data[0].id;
    console.log(`\nFetching details for merchant: ${merchantId}`);
    const details = await client.checkout.merchants.get(merchantId);
    console.log(`  Name: ${details.data.name}`);
    console.log(`  Capabilities: ${details.data.capabilities.join(", ")}`);
  }
}

main().catch(console.error);
