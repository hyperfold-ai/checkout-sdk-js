/**
 * Search Products
 *
 * Demonstrates filter-based search (GET) and agentic prompt extraction (POST).
 *
 * Run:
 *   tsx search-products.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // ── Filter-based search (GET /v1/products) ──────────────

  console.log("=== Filter-based Search ===\n");

  console.log('Marketplace search: "organic coffee beans"');
  const marketplaceResults = await client.checkout.products.search({
    query: "organic coffee beans",
    size: 5,
  });
  console.log(`Found ${marketplaceResults.data?.length ?? 0} products`);
  for (const product of marketplaceResults.data ?? []) {
    console.log(
      `  ${product.name} — ${product.price.amount} ${product.price.currency} (${product.in_stock ? "In Stock" : "Out of Stock"})`,
    );
  }

  console.log('\nFiltered search: "bread" under 1000 (minor units)');
  const filteredResults = await client.checkout.products.search({
    query: "bread",
    max_price: "1000",
    category: "Bakery",
    size: 5,
  });
  console.log(`Found ${filteredResults.data?.length ?? 0} products`);
  for (const product of filteredResults.data ?? []) {
    console.log(`  ${product.name} — ${product.price.amount} ${product.price.currency}`);
  }

  // ── Agentic prompt extraction (POST /v1/products/extract) ──

  console.log("\n=== Agentic Prompt Extraction ===\n");

  console.log("Extracting products from natural-language prompt...");
  const extracted = await client.checkout.products.extract({
    prompt:
      "I need organic sourdough bread, free-range eggs, unsalted butter, " +
      "and fresh strawberries for a family brunch this weekend. " +
      "Preferably under £10 each, from local bakeries or farm shops.",
    max_tokens: 65536,
    category: "Grocery",
  });
  console.log(`Extracted ${extracted.data?.length ?? 0} products`);
  for (const product of extracted.data ?? []) {
    console.log(
      `  ${product.name} — ${product.price.amount} ${product.price.currency} (merchant: ${product.merchant_id})`,
    );
  }

  // Get full details for extracted products
  if (extracted.data && extracted.data.length > 0) {
    const productId = extracted.data[0].id;
    console.log(`\nProduct details for: ${productId}`);
    const details = await client.checkout.products.get(productId);
    console.log(`  Name: ${details.data.name}`);
    console.log(`  Brand: ${details.data.brand ?? "N/A"}`);
    console.log(`  SKU: ${details.data.sku ?? "N/A"}`);
    if (details.data.variants?.length) {
      console.log(`  Variants: ${details.data.variants.length}`);
    }
  }
}

main().catch(console.error);
