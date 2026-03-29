/**
 * Groceries & Supermarket Checkout
 *
 * Demonstrates:
 * - Prompt-first weekly shop from natural language
 * - Photo-based item addition (scan a fridge / shopping list)
 * - Multi-merchant price optimisation
 * - Delivery and collection fulfilment with slot selection
 * - Basket management with direct catalogue IDs
 * - Contextual recommendations based on purchase history
 *
 * Run:
 *   tsx verticals/groceries.ts
 */

import { createClient } from "../config.js";

async function weeklyShop() {
  const hf = createClient();

  console.log("=== Weekly Grocery Shop (Prompt-First) ===\n");

  // ── Create checkout from a natural-language prompt ────

  const session = await hf.checkout.sessions.create({
    user_id: "usr_alice_42",
    input: {
      type: "text",
      prompt:
        "Order my usual weekly groceries for Saturday — " +
        "organic milk, sourdough bread, free-range eggs, " +
        "avocados, cherry tomatoes, and chicken thighs",
    },
    context: true, // uses purchase history + dietary preferences
    options: {
      multi_merchant: true,
      price_optimise: true,
      delivery_window: "saturday_am",
    },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Status: ${session.data.status}`);
  console.log(`Resolved items: ${session.data.resolved_items}`);
  console.log(`Merchants: ${session.data.merchants.join(", ")}`);
  console.log(`Total: ${session.data.total.amount} ${session.data.total.currency}`);

  // ── Add items from a photo of a handwritten shopping list ──

  console.log("\n--- Adding items from a photo ---");
  const withPhoto = await session.items.add({
    input: {
      type: "photo",
      image_url: "https://example.com/shopping-list-photo.jpg",
      hint: "Handwritten list on the fridge",
    },
  });
  console.log(`Items after photo: ${withPhoto.data.basket.item_count}`);

  // ── Direct adjustments — add/remove by catalogue ID ───

  console.log("\n--- Direct basket adjustments ---");
  const adjusted = await withPhoto.update({
    add: [
      { catalogue_id: "cat_oat_milk_1l", quantity: 2 },
      { catalogue_id: "cat_greek_yogurt_500g", quantity: 1 },
    ],
    remove: ["cat_regular_milk_2l"], // swapped for oat milk
  });
  console.log(`Items: ${adjusted.data.basket.item_count}`);
  console.log(`Total: ${adjusted.data.totals.total.amount} ${adjusted.data.totals.total.currency}`);

  // ── Check what else goes well with this basket ────────

  console.log("\n--- Recommendations ---");
  const recs = await adjusted.recommendations({ limit: 3 });
  for (const item of recs.data ?? []) {
    console.log(`  ${item.name} — ${item.price.amount} ${item.price.currency} (${item.reason})`);
  }

  // ── Fulfilment: choose delivery with Saturday AM slot ─

  console.log("\n--- Fulfilment ---");
  const methods = await adjusted.fulfilment.methods();
  for (const m of methods.data ?? []) {
    const cost = m.cost ? `${m.cost.amount} ${m.cost.currency}` : "Free";
    console.log(`  ${m.label} — ${cost} (${m.estimated_duration ?? "instant"})`);
  }

  const deliverySlots = await adjusted.fulfilment.slots({
    type: "delivery",
    date: "2025-06-14",
  });
  const satAm = (deliverySlots.data ?? []).find(
    (s) => s.available && s.start_time <= "12:00",
  );
  if (satAm) {
    console.log(`Selected: ${satAm.date} ${satAm.start_time}–${satAm.end_time}`);
  }

  const withFulfilment = await adjusted.fulfilment.set({
    type: "delivery",
    slot_id: satAm?.id,
    shipping: {
      address: {
        line1: "42 Orchard Lane",
        city: "London",
        postal_code: "E8 3DL",
        country: "GB",
      },
      instructions: "Leave with the neighbour if not home",
    },
  });

  // ── Customer & billing ────────────────────────────────

  const ready = await withFulfilment.setCustomer({
    email: "alice@example.com",
    first_name: "Alice",
    last_name: "Green",
    phone: "+44 7700 900111",
  });

  // ── Place the order ───────────────────────────────────

  console.log("\n--- Placing order ---");
  const placed = await ready.place({
    wallet_id: "wal_alice_main",
    split_by_merchant: true,
  });
  console.log(`Status: ${placed.data.status}`);
  console.log(`Total: ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`);
  if (placed.data.payment) {
    console.log(`Payment: ${placed.data.payment.status}`);
  }
}

async function clickAndCollect() {
  const hf = createClient();

  console.log("\n\n=== Click & Collect (Lunchtime Order) ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_bob_77",
    input: {
      type: "text",
      prompt: "Meal deal — chicken Caesar wrap, sparkling water, and a brownie",
    },
    context: true,
  });
  console.log(`Checkout: ${session.id} (${session.data.resolved_items} items resolved)`);

  // Browse collection slots near the office
  const slots = await session.fulfilment.slots({
    type: "collection",
    date: "2025-06-10",
    location_id: "loc_shoreditch_high_st",
  });
  const lunchSlot = (slots.data ?? []).find(
    (s) => s.available && s.start_time >= "12:00" && s.start_time < "13:00",
  );

  if (lunchSlot) {
    console.log(`Collecting at ${lunchSlot.location?.name} ${lunchSlot.start_time}–${lunchSlot.end_time}`);
    const withCollection = await session.fulfilment.set({
      type: "collection",
      slot_id: lunchSlot.id,
      collection: {
        location_id: "loc_shoreditch_high_st",
        slot: lunchSlot,
        collector_name: "Bob",
      },
    });

    const placed = await withCollection.place({ wallet_id: "wal_bob_daily" });
    console.log(`Order placed: ${placed.data.status}`);
  }
}

async function main() {
  await weeklyShop();
  await clickAndCollect();
}

main().catch(console.error);
