/**
 * Travel & Hospitality
 *
 * Demonstrates:
 * - Multi-component trip booking (hotel + transfers + activities)
 * - Date-range based service checkout
 * - Multi-merchant coordination (hotel chain + tour operator + car rental)
 * - Voice-based concierge interactions
 * - Fulfilment with mixed methods (digital confirmations + physical transfers)
 *
 * Run:
 *   tsx verticals/travel.ts
 */

import { createClient } from "../config.js";

async function bookHolidayPackage() {
  const hf = createClient();

  console.log("=== Holiday Package Booking ===\n");

  // ── Book a full trip from a single prompt ─────────────

  const session = await hf.checkout.sessions.create({
    user_id: "usr_emma_55",
    input: {
      type: "text",
      prompt:
        "Book 5 nights in Lisbon from July 10th for 2 adults. " +
        "Boutique hotel near Alfama, airport transfer both ways, " +
        "and a sunset sailing tour.",
    },
    context: true, // past travel preferences, loyalty memberships
    options: {
      multi_merchant: true,
      price_optimise: true,
    },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);
  console.log(`Merchants: ${session.data.merchants.join(", ")}`);

  console.log("\nItinerary:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name}`);
    console.log(`    ${item.unit_price.amount} ${item.unit_price.currency} × ${item.quantity}`);
  }
  console.log(`\nPackage total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // ── Add activities via prompt ─────────────────────────

  console.log("\n--- Adding activities ---");
  const withActivities = await session.items.add({
    input: {
      type: "text",
      prompt:
        "Also add a guided food tour of Lisbon on July 12th " +
        "and a day trip to Sintra on July 13th",
    },
  });
  console.log(`Items: ${withActivities.data.basket.item_count}`);
  console.log(`Total: ${withActivities.data.totals.total.amount} ${withActivities.data.totals.total.currency}`);

  // ── Recommendations for the trip ──────────────────────

  console.log("\n--- Trip recommendations ---");
  const recs = await withActivities.recommendations({ limit: 3 });
  for (const item of recs.data ?? []) {
    console.log(`  ${item.name} — ${item.price.amount} ${item.price.currency}`);
    if (item.reason) console.log(`    ${item.reason}`);
  }

  // ── Digital fulfilment (e-confirmations) ──────────────

  await withActivities.fulfilment.set({ type: "digital" });

  // ── Complete booking ──────────────────────────────────

  const ready = await withActivities.setCustomer({
    email: "emma@example.com",
    first_name: "Emma",
    last_name: "Taylor",
    phone: "+44 7700 900333",
  });

  console.log("\n--- Placing booking ---");
  const placed = await ready.place({
    wallet_id: "wal_emma_travel",
    split_by_merchant: true,
  });
  console.log(`Status: ${placed.data.status}`);
  console.log(`Total: ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`);
}

async function hotelConcierge() {
  const hf = createClient();

  console.log("\n\n=== Hotel Concierge (Voice) ===\n");

  // Guest calls the in-room voice assistant
  const session = await hf.checkout.sessions.create({
    user_id: "usr_guest_rm412",
    input: {
      type: "voice",
      prompt:
        "Room service — two club sandwiches, a bottle of sparkling water, " +
        "and a late checkout tomorrow until 2pm",
    },
    context: true, // room number, guest preferences, allergies
  });

  console.log(`Order: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }

  // Room delivery fulfilment
  const methods = await session.fulfilment.methods();
  console.log("\nFulfilment options:");
  for (const m of methods.data ?? []) {
    console.log(`  ${m.label} — ${m.estimated_duration ?? "instant"}`);
  }

  await session.fulfilment.set({
    type: "delivery",
    shipping: {
      address: { line1: "Room 412", city: "Lisbon", postal_code: "1100-148", country: "PT" },
      instructions: "Please knock, do not ring the bell",
    },
  });

  const placed = await session.place({ wallet_id: "wal_hotel_rm412" });
  console.log(`\nOrder placed: ${placed.data.status}`);
  console.log("Charged to room 412.");
}

async function main() {
  await bookHolidayPackage();
  await hotelConcierge();
}

main().catch(console.error);
