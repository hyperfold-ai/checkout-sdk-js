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
  const byProduct = await client.checkout.products.recommendations({
    product_ids: "prod_001,prod_002",
    limit: 5,
  });
  console.log(`  Found ${byProduct.data?.length ?? 0} recommendations`);
  for (const rec of byProduct.data ?? []) {
    console.log(
      `  ${rec.product.name} — ${rec.product.price.amount} ${rec.product.price.currency}`,
    );
    if (rec.reason) console.log(`    Reason: ${rec.reason}`);
    if (rec.score != null) console.log(`    Score: ${rec.score}`);
  }

  console.log("\nRecommendations by category...");
  const byCategory = await client.checkout.products.recommendations({
    category: "Bakery",
    merchant_id: "merchant_123",
    limit: 3,
  });
  console.log(`  Found ${byCategory.data?.length ?? 0} recommendations`);
  for (const rec of byCategory.data ?? []) {
    console.log(
      `  ${rec.product.name} — ${rec.product.price.amount} ${rec.product.price.currency}`,
    );
  }

  // ── Checkout-context recommendations ──────────────────

  console.log("\n=== Checkout Recommendations ===\n");

  const session = await client.checkout.sessions.create({
    input: {
      type: "text",
      prompt: "Sourdough bread and free-range eggs for brunch",
    },
    context: true,
  });
  console.log(`Checkout ${session.id} created — resolved ${session.data.resolved_items} items`);

  console.log("\nGetting recommendations for this basket...");
  const recs = await session.recommendations({ limit: 5 });
  console.log(`  Found ${recs.data?.length ?? 0} recommended items`);
  for (const item of recs.data ?? []) {
    console.log(`  ${item.name} — ${item.price.amount} ${item.price.currency}`);
    if (item.reason) console.log(`    ${item.reason}`);
  }

  // Add a recommended item to the basket
  if (recs.data && recs.data.length > 0) {
    const rec = recs.data[0];
    console.log(`\nAdding recommended item: ${rec.name}`);
    const updated = await session.items.add({
      items: [
        {
          product_id: rec.product_id ?? undefined,
          name: rec.name,
          quantity: 1,
          unit_price: rec.price,
        },
      ],
    });
    console.log(`  Items: ${updated.data.basket.item_count}`);
    console.log(`  Total: ${updated.data.totals.total.amount} ${updated.data.totals.total.currency}`);
  }
}

main().catch(console.error);
