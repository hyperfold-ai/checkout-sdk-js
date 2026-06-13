/**
 * Fashion & Retail
 *
 * Demonstrates:
 * - Photo-based shopping (snap an outfit, find similar items)
 * - Visual search from social media screenshots
 * - Multi-merchant price comparison for fashion items
 * - Try-before-you-buy with collection returns
 * - Size/colour variant resolution from natural language
 *
 * Run:
 *   tsx verticals/fashion.ts
 */

import { createClient } from "../config.js";

async function shopFromPhoto() {
  const hf = createClient();

  console.log("=== Shop from Photo (Street Style) ===\n");

  // ── Snap someone's outfit and find similar items ──────

  const session = await hf.checkout.sessions.create({
    user_id: "usr_lily_14",
    input: {
      type: "photo",
      image_url: "https://example.com/street-style-outfit.jpg",
      hint: "I love the oversized blazer and those white sneakers",
    },
    context: true, // size profile, style preferences, past purchases
    options: {
      multi_merchant: true,
      price_optimise: true,
    },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);
  console.log(`From: ${session.data.merchants.join(", ")}`);

  console.log("\nMatched items:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name}`);
    console.log(`    ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`Total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // ── Refine via prompt ─────────────────────────────────

  console.log("\n--- Refining ---");
  const refined = await session.update({
    input: {
      type: "text",
      prompt: "Make the blazer a size M in navy, and the sneakers size 7 UK",
    },
  });

  for (const item of refined.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }

  // ── Recommendations (complete the look) ───────────────

  console.log("\n--- Complete the look ---");
  const recs = await refined.recommendations({ limit: 3 });
  for (const item of recs.data ?? []) {
    console.log(`  ${item.name} — ${item.price.amount} ${item.price.currency}`);
    if (item.reason) console.log(`    ${item.reason}`);
  }

  // ── Delivery ──────────────────────────────────────────

  await refined.fulfilment.set({
    type: "delivery",
    shipping: {
      address: {
        line1: "7 Fashion Street",
        city: "London",
        postal_code: "E1 6LY",
        country: "GB",
      },
    },
  });

  const ready = await refined.setCustomer({
    email: "lily@example.com",
    first_name: "Lily",
    last_name: "Chen",
  });

  const placed = await ready.place({
    wallet_id: "wal_lily_shopping",
    split_by_merchant: true,
  });
  console.log(`\nOrder placed: ${placed.data.status}`);
  console.log(`Total: ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`);
}

async function socialMediaShop() {
  const hf = createClient();

  console.log("\n\n=== Shop from Instagram Screenshot ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_lily_14",
    input: {
      type: "image",
      image_url: "https://example.com/instagram-screenshot-handbag.png",
      hint: "The crossbody bag in the second photo",
    },
    context: true,
    options: { price_optimise: true },
  });

  console.log(`Matched: ${session.data.resolved_items} item(s)`);
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
    console.log(`  From: ${session.data.merchants.join(", ")}`);
  }

  await session.fulfilment.set({ type: "delivery", shipping: {
    address: { line1: "7 Fashion Street", city: "London", postal_code: "E1 6LY", country: "GB" },
  }});

  const placed = await session.place({ wallet_id: "wal_lily_shopping" });
  console.log(`\nOrder: ${placed.data.status}`);
}

async function main() {
  await shopFromPhoto();
  await socialMediaShop();
}

main().catch(console.error);
