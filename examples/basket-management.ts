/**
 * Basket Management
 *
 * Demonstrates basket operations using the prompt-first API:
 * - Add items via natural-language prompt
 * - Add items via image/photo input
 * - Add items directly by catalogue ID
 * - Remove items via update
 *
 * Run:
 *   tsx basket-management.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // ── Create checkout with prompt ──────────────────────

  console.log("=== Basket Management ===\n");

  const session = await client.checkout.sessions.create({
    user_id: "usr_abc123",
    input: {
      type: "text",
      prompt: "Start a new grocery order",
    },
  });
  console.log(`Created checkout: ${session.id}`);
  console.log(`  Items: ${session.data.basket.item_count}`);

  // ── Add items via prompt ─────────────────────────────

  console.log("\n--- Add items via prompt ---");
  const withGroceries = await session.items.add({
    input: {
      type: "text",
      prompt: "Add 2 loaves of sourdough bread, a dozen free-range eggs, and 500g unsalted butter",
    },
  });
  console.log(`  Items: ${withGroceries.data.basket.item_count}`);
  console.log(`  Total: ${withGroceries.data.totals.total.amount} ${withGroceries.data.totals.total.currency}`);

  // ── Add items via photo ──────────────────────────────

  console.log("\n--- Add items from a photo ---");
  const withPhoto = await withGroceries.items.add({
    input: {
      type: "photo",
      image_url: "https://example.com/fridge-contents.jpg",
      hint: "The items that are running low",
    },
  });
  console.log(`  Items: ${withPhoto.data.basket.item_count}`);

  // ── Add items directly by catalogue ID ───────────────

  console.log("\n--- Add items directly ---");
  const withDirect = await withPhoto.update({
    add: [
      { catalogue_id: "cat_coffee_beans_500g", quantity: 1 },
      { catalogue_id: "cat_oat_milk_1l", quantity: 2 },
    ],
  });
  console.log(`  Items: ${withDirect.data.basket.item_count}`);
  console.log(`  Total: ${withDirect.data.totals.total.amount} ${withDirect.data.totals.total.currency}`);
  for (const item of withDirect.data.basket.items) {
    console.log(`    ${item.name} x${item.quantity} — ${item.total_price.amount} ${item.total_price.currency}`);
  }

  // ── Remove items ─────────────────────────────────────

  console.log("\n--- Remove items ---");
  const afterRemove = await withDirect.update({
    remove: ["cat_oat_milk_1l"],
  });
  console.log(`  Items after remove: ${afterRemove.data.basket.item_count}`);
  console.log(`  Total: ${afterRemove.data.totals.total.amount} ${afterRemove.data.totals.total.currency}`);
}

main().catch(console.error);
