/**
 * Restaurants & Food Delivery
 *
 * Demonstrates:
 * - Prompt-first restaurant ordering (dine-in, takeaway, delivery)
 * - Photo-based menu ordering (snap a menu, order from it)
 * - Group ordering with split payments
 * - Dietary context (allergies, preferences)
 * - Collection and delivery fulfilment with time slots
 *
 * Run:
 *   tsx verticals/restaurants.ts
 */

import { createClient } from "../config.js";

async function deliveryOrder() {
  const hf = createClient();

  console.log("=== Restaurant Delivery Order ===\n");

  // ── Order from a natural-language prompt ──────────────

  const session = await hf.checkout.sessions.create({
    user_id: "usr_sarah_88",
    input: {
      type: "text",
      prompt:
        "Order from Dishoom — chicken ruby curry, house black daal, " +
        "garlic naan × 2, and a mango lassi. " +
        "No nuts — I have an allergy.",
    },
    context: true, // dietary profile, delivery address on file
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Restaurant: ${session.data.merchants.join(", ")}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);

  console.log("\nOrder:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} × ${item.quantity} — ${item.total_price.amount} ${item.total_price.currency}`);
  }
  console.log(`Subtotal: ${session.data.totals.subtotal.amount} ${session.data.totals.subtotal.currency}`);

  // ── Delivery fulfilment ───────────────────────────────

  const deliverySlots = await session.fulfilment.slots({
    type: "delivery",
  });
  const asap = (deliverySlots.data ?? []).find((s) => s.available);
  if (asap) {
    console.log(`\nDelivery: ${asap.start_time}–${asap.end_time} (${asap.date})`);
  }

  const withDelivery = await session.fulfilment.set({
    type: "delivery",
    slot_id: asap?.id,
    shipping: {
      address: {
        line1: "15 Brick Lane",
        city: "London",
        postal_code: "E1 6PU",
        country: "GB",
      },
      instructions: "Flat 3, second floor. Buzzer is broken — please call.",
    },
  });

  const placed = await withDelivery.place({ wallet_id: "wal_sarah_food" });
  console.log(`\nOrder placed: ${placed.data.status}`);
  console.log(`Total (incl. delivery): ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`);
}

async function photoMenuOrder() {
  const hf = createClient();

  console.log("\n\n=== Photo Menu Order (Dine-In) ===\n");

  // Snap a photo of the restaurant menu to order
  const session = await hf.checkout.sessions.create({
    user_id: "usr_mike_21",
    input: {
      type: "photo",
      image_url: "https://example.com/restaurant-menu-page2.jpg",
      hint: "The pasta section — I want the truffle tagliatelle and the burrata starter",
    },
    context: true,
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }

  // Add drinks via text
  const withDrinks = await session.items.add({
    input: {
      type: "text",
      prompt: "Add a glass of house red and a sparkling water",
    },
  });
  console.log(`\nWith drinks: ${withDrinks.data.basket.item_count} items`);
  console.log(`Total: ${withDrinks.data.totals.total.amount} ${withDrinks.data.totals.total.currency}`);

  // Dine-in — digital fulfilment (order sent to kitchen)
  await withDrinks.fulfilment.set({ type: "digital" });
  const placed = await withDrinks.place({ wallet_id: "wal_mike_dining" });
  console.log(`\nOrder sent to kitchen: ${placed.data.status}`);
}

async function groupTakeaway() {
  const hf = createClient();

  console.log("\n\n=== Group Takeaway Order ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_team_lunch",
    input: {
      type: "text",
      prompt:
        "Office lunch for 4 from Pret: " +
        "2 × chicken avocado wrap, 1 × veggie baguette, " +
        "1 × salmon sushi pack, 4 × flat whites",
    },
    context: true,
  });

  console.log(`Checkout: ${session.id} (${session.data.resolved_items} items)`);

  // Collection from the nearest branch
  const collectionSlots = await session.fulfilment.slots({
    type: "collection",
    location_id: "loc_pret_shoreditch",
  });
  const nextSlot = (collectionSlots.data ?? []).find((s) => s.available);
  if (nextSlot) {
    console.log(`Collection: ${nextSlot.start_time} at ${nextSlot.location?.name}`);
  }

  await session.fulfilment.set({
    type: "collection",
    slot_id: nextSlot?.id,
    collection: {
      location_id: "loc_pret_shoreditch",
      collector_name: "Team Lunch",
    },
  });

  const placed = await session.place({ wallet_id: "wal_company_expenses" });
  console.log(`Order placed: ${placed.data.status}`);
  console.log(`Total: ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`);
}

async function main() {
  await deliveryOrder();
  await photoMenuOrder();
  await groupTakeaway();
}

main().catch(console.error);
