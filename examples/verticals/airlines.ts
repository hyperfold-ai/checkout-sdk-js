/**
 * Airlines & Flight Booking
 *
 * Demonstrates:
 * - Prompt-first flight search and booking
 * - Multi-leg itinerary resolution (outbound + return)
 * - Seat preferences and extras (legroom, meals, baggage)
 * - Digital fulfilment (e-ticket / boarding pass)
 * - Context-aware rebooking
 *
 * Run:
 *   tsx verticals/airlines.ts
 */

import { createClient } from "../config.js";

async function bookReturn() {
  const hf = createClient();

  console.log("=== Flight Booking (Return Trip) ===\n");

  // ── Book a return flight from a single prompt ─────────

  const session = await hf.checkout.sessions.create({
    user_id: "usr_james_99",
    input: {
      type: "text",
      prompt:
        "Book me a return to Barcelona next Friday, " +
        "window seat, extra legroom. Return Sunday evening.",
    },
    context: true, // uses frequent flyer info, past routes, seating prefs
    options: {
      multi_merchant: true, // consider multiple airlines
      price_optimise: true,
    },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Status: ${session.data.status}`);
  console.log(`Resolved items: ${session.data.resolved_items}`);
  console.log(`Merchants: ${session.data.merchants.join(", ")}`);

  // Show resolved flights
  console.log("\nResolved itinerary:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name}`);
    console.log(`    ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`\nTotal: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // ── Add extras via prompt ─────────────────────────────

  console.log("\n--- Adding extras ---");
  const withExtras = await session.items.add({
    input: {
      type: "text",
      prompt: "Add priority boarding and 23kg checked bag for both legs",
    },
  });
  console.log(`Items: ${withExtras.data.basket.item_count}`);
  console.log(`Total: ${withExtras.data.totals.total.amount} ${withExtras.data.totals.total.currency}`);

  // ── Digital fulfilment (e-tickets) ────────────────────

  console.log("\n--- Fulfilment ---");
  const methods = await withExtras.fulfilment.methods();
  for (const m of methods.data ?? []) {
    console.log(`  ${m.label} — instant: ${m.instant}, slots_required: ${m.slots_required}`);
  }

  // Airlines use digital fulfilment — instant, no slots needed
  const withFulfilment = await withExtras.fulfilment.set({
    type: "digital",
  });
  console.log("Fulfilment: digital (e-ticket)");

  // ── Passenger details ─────────────────────────────────

  const ready = await withFulfilment.setCustomer({
    email: "james@example.com",
    first_name: "James",
    last_name: "Wilson",
    phone: "+44 7700 900222",
  });

  // ── Place the booking ─────────────────────────────────

  console.log("\n--- Placing booking ---");
  const placed = await ready.place({
    wallet_id: "wal_james_travel",
  });
  console.log(`Status: ${placed.data.status}`);
  console.log(`Total: ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`);
  if (placed.data.payment) {
    console.log(`Payment: ${placed.data.payment.status}`);
    console.log(`Transaction: ${placed.data.payment.transaction_id}`);
  }
}

async function rebookFlight() {
  const hf = createClient();

  console.log("\n\n=== Flight Rebooking ===\n");

  // Resume an existing session
  const session = await hf.checkout.sessions.get("chk_flight_456");

  // Modify the return leg via prompt
  console.log("Rebooking return leg...");
  const updated = await session.update({
    input: {
      type: "text",
      prompt: "Change return to Monday morning instead, same preferences",
    },
  });

  console.log(`Updated items: ${updated.data.basket.item_count}`);
  for (const item of updated.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`New total: ${updated.data.totals.total.amount} ${updated.data.totals.total.currency}`);
}

async function main() {
  await bookReturn();
  await rebookFlight();
}

main().catch(console.error);
