/**
 * Search Products
 *
 * Browse products across the marketplace or from specific merchants.
 *
 * Run:
 *   tsx search-products.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // Search across the entire marketplace
  console.log('Marketplace search: "organic coffee beans"');
  const marketplaceResults = await client.products.search({
    query: "organic coffee beans",
    size: 5,
  });
  console.log(`Found ${marketplaceResults.data?.length ?? 0} products`);
  for (const product of marketplaceResults.data ?? []) {
    console.log(
      `  ${product.name} — ${product.price} ${product.currency} (${product.inStock ? "In Stock" : "Out of Stock"})`,
    );
  }

  // Search from a specific merchant with price filter
  console.log('\nFiltered search: "bread" under 10.00');
  const filteredResults = await client.products.search({
    query: "bread",
    maxPrice: "10.00",
    category: "Bakery",
    size: 5,
  });
  console.log(`Found ${filteredResults.data?.length ?? 0} products`);
  for (const product of filteredResults.data ?? []) {
    console.log(`  ${product.name} — ${product.price} ${product.currency}`);
  }

  // Get product details
  if (marketplaceResults.data && marketplaceResults.data.length > 0) {
    const productId = marketplaceResults.data[0].id;
    console.log(`\nProduct details for: ${productId}`);
    const details = await client.products.get(productId);
    console.log(`  Name: ${details.data.name}`);
    console.log(`  Brand: ${details.data.brand ?? "N/A"}`);
    console.log(`  SKU: ${details.data.sku ?? "N/A"}`);
    if (details.data.variants?.length) {
      console.log(`  Variants: ${details.data.variants.length}`);
    }
  }
}

main().catch(console.error);
