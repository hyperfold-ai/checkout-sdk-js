/**
 * Product Recommendations
 *
 * Demonstrates how to get product recommendations:
 * 1. Standalone recommendations based on product IDs, merchant, or category
 * 2. Checkout-context recommendations for the current basket
 *
 * Run:
 *   tsx product-recommendations.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // ── Standalone product recommendations ────────────────

  console.log("=== Standalone Product Recommendations ===\n");

  console.log("Recommendations based on product IDs...");
  const byProduct = await client.products.recommendations({
    productIds: "prod_001,prod_002",
    limit: 5,
  });
  console.log(`  Found ${byProduct.data?.length ?? 0} recommendations`);
  for (const rec of byProduct.data ?? []) {
    console.log(
      `  ${rec.product.name} — ${rec.product.price} ${rec.product.currency}`,
    );
    if (rec.reason) console.log(`    Reason: ${rec.reason}`);
    if (rec.score != null) console.log(`    Score: ${rec.score}`);
  }

  console.log("\nRecommendations by category...");
  const byCategory = await client.products.recommendations({
    category: "Bakery",
    merchantId: "merchant_123",
    limit: 3,
  });
  console.log(`  Found ${byCategory.data?.length ?? 0} recommendations`);
  for (const rec of byCategory.data ?? []) {
    console.log(
      `  ${rec.product.name} — ${rec.product.price} ${rec.product.currency}`,
    );
  }

  // ── Checkout-context recommendations ──────────────────

  console.log("\n=== Checkout Recommendations ===\n");

  const session = await client.checkouts.create({
    merchantId: "merchant_123",
    items: [
      {
        productId: "prod_001",
        name: "Sourdough Bread",
        quantity: 1,
        unitPrice: "4.50",
      },
      {
        productId: "prod_002",
        name: "Free-range Eggs",
        quantity: 1,
        unitPrice: "3.99",
      },
    ],
  });
  console.log(`Checkout ${session.id} created with ${session.data.basket.itemCount} items`);

  console.log("\nGetting recommendations for this basket...");
  const recs = await session.recommendations({ limit: 5 });
  console.log(`  Found ${recs.data?.length ?? 0} recommended items`);
  for (const item of recs.data ?? []) {
    console.log(`  ${item.name} — ${item.price} ${item.currency}`);
    if (item.reason) console.log(`    ${item.reason}`);
  }

  // Add a recommended item to the basket
  if (recs.data && recs.data.length > 0) {
    const rec = recs.data[0];
    console.log(`\nAdding recommended item: ${rec.name}`);
    const updated = await session.items.add({
      productId: rec.productId ?? undefined,
      name: rec.name,
      quantity: 1,
      unitPrice: rec.price,
    });
    console.log(`  Items: ${updated.data.basket.itemCount}`);
    console.log(`  Subtotal: ${updated.data.totals.subtotal}`);
  }
}

main().catch(console.error);
