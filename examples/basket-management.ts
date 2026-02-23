/**
 * Basket Management
 *
 * Demonstrates all basket operations:
 * - Add a single item
 * - Add multiple items in batch
 * - Update item quantity
 * - Remove a single item
 * - Remove multiple items in batch
 * - Replace all items (set)
 *
 * Run:
 *   tsx basket-management.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // ── Create empty checkout ─────────────────────────────

  console.log("=== Basket Management ===\n");

  const session = await client.checkouts.create({
    merchantId: "merchant_123",
  });
  console.log(`Created checkout: ${session.id}`);
  console.log(`  Items: ${session.data.basket.itemCount}`);

  // ── Add a single item ─────────────────────────────────

  console.log("\n--- Add single item ---");
  const withBread = await session.items.add({
    productId: "prod_001",
    name: "Sourdough Bread",
    quantity: 1,
    unitPrice: "4.50",
  });
  console.log(`  Items: ${withBread.data.basket.itemCount}`);
  console.log(`  Subtotal: ${withBread.data.totals.subtotal}`);

  // ── Add multiple items in batch ───────────────────────

  console.log("\n--- Add batch of items ---");
  const withBatch = await withBread.items.addBatch({
    items: [
      {
        productId: "prod_002",
        name: "Free-range Eggs (12 pack)",
        quantity: 1,
        unitPrice: "3.99",
      },
      {
        productId: "prod_003",
        name: "Unsalted Butter",
        quantity: 2,
        unitPrice: "2.50",
      },
      {
        productId: "prod_004",
        name: "Fresh Strawberries",
        quantity: 1,
        unitPrice: "3.00",
      },
    ],
  });
  console.log(`  Items: ${withBatch.data.basket.itemCount}`);
  console.log(`  Subtotal: ${withBatch.data.totals.subtotal}`);
  for (const item of withBatch.data.basket.items) {
    console.log(`    ${item.name} x${item.quantity} — ${item.totalPrice}`);
  }

  // ── Update item quantity ──────────────────────────────

  console.log("\n--- Update quantity ---");
  const butterItem = withBatch.data.basket.items.find(
    (i) => i.name === "Unsalted Butter",
  );
  if (butterItem) {
    const updated = await withBatch.items.update(butterItem.id, {
      quantity: 3,
    });
    const updatedButter = updated.data.basket.items.find(
      (i) => i.id === butterItem.id,
    );
    console.log(
      `  Butter quantity: ${updatedButter?.quantity} (total: ${updatedButter?.totalPrice})`,
    );
  }

  // ── Remove a single item ──────────────────────────────

  console.log("\n--- Remove single item ---");
  const strawberryItem = withBatch.data.basket.items.find(
    (i) => i.name === "Fresh Strawberries",
  );
  if (strawberryItem) {
    const afterRemove = await withBatch.items.remove(strawberryItem.id);
    console.log(`  Items after remove: ${afterRemove.data.basket.itemCount}`);
  }

  // ── Remove multiple items in batch ────────────────────

  console.log("\n--- Remove batch of items ---");
  const itemIds = withBatch.data.basket.items
    .filter((i) => i.name !== "Sourdough Bread")
    .map((i) => i.id);
  const afterBatchRemove = await withBatch.items.removeBatch({
    itemIds,
  });
  console.log(
    `  Items after batch remove: ${afterBatchRemove.data.basket.itemCount}`,
  );

  // ── Replace all items (set) ───────────────────────────

  console.log("\n--- Replace all items (set) ---");
  const replaced = await afterBatchRemove.items.set({
    items: [
      {
        productId: "prod_010",
        name: "Artisan Coffee Beans (500g)",
        quantity: 1,
        unitPrice: "12.99",
      },
      {
        productId: "prod_011",
        name: "Oat Milk (1L)",
        quantity: 2,
        unitPrice: "1.80",
      },
    ],
  });
  console.log(`  Items: ${replaced.data.basket.itemCount}`);
  console.log(`  Subtotal: ${replaced.data.totals.subtotal}`);
  for (const item of replaced.data.basket.items) {
    console.log(`    ${item.name} x${item.quantity} — ${item.totalPrice}`);
  }
}

main().catch(console.error);
