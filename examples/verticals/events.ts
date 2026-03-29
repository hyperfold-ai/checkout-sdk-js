/**
 * Events & Ticketing
 *
 * Demonstrates:
 * - Concert/festival ticket booking from natural language
 * - Seat selection and upgrades via prompt
 * - Group booking with multiple ticket types
 * - Digital fulfilment (e-tickets / QR codes)
 * - Event add-ons (parking, merchandise, food packages)
 *
 * Run:
 *   tsx verticals/events.ts
 */

import { createClient } from "../config.js";

async function concertTickets() {
  const hf = createClient();

  console.log("=== Concert Ticket Booking ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_dave_66",
    input: {
      type: "text",
      prompt:
        "2 tickets to Arctic Monkeys at the O2 on August 15th. " +
        "Standing if available, otherwise lower tier seats together.",
    },
    context: true, // past events, venue preferences
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);
  console.log(`Venue: ${session.data.merchants.join(", ")}`);

  console.log("\nTickets:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} × ${item.quantity}`);
    console.log(`    ${item.unit_price.amount} ${item.unit_price.currency} each`);
  }
  console.log(`Total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // ── Add-ons ───────────────────────────────────────────

  console.log("\n--- Add-ons ---");
  const withAddons = await session.items.add({
    input: {
      type: "text",
      prompt: "Add car parking and a drinks package for two",
    },
  });
  console.log(`Items: ${withAddons.data.basket.item_count}`);
  console.log(`Total: ${withAddons.data.totals.total.amount} ${withAddons.data.totals.total.currency}`);

  // ── Digital fulfilment (e-tickets) ────────────────────

  const methods = await withAddons.fulfilment.methods();
  for (const m of methods.data ?? []) {
    console.log(`  ${m.label} — instant: ${m.instant}`);
  }
  await withAddons.fulfilment.set({ type: "digital" });

  // ── Place booking ─────────────────────────────────────

  const ready = await withAddons.setCustomer({
    email: "dave@example.com",
    first_name: "Dave",
    last_name: "Roberts",
    phone: "+44 7700 900555",
  });

  const placed = await ready.place({ wallet_id: "wal_dave_events" });
  console.log(`\nBooking confirmed: ${placed.data.status}`);
  console.log(`Total: ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`);
}

async function festivalWeekend() {
  const hf = createClient();

  console.log("\n\n=== Festival Weekend Pass ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_group_fest",
    input: {
      type: "text",
      prompt:
        "4 weekend passes to Glastonbury 2025 with camping. " +
        "2 adults, 2 teens (ages 14 and 16). " +
        "Include the Thursday early entry upgrade.",
    },
    context: true,
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} × ${item.quantity} — ${item.total_price.amount} ${item.total_price.currency}`);
  }
  console.log(`Total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // Festival merch
  console.log("\n--- Festival merchandise ---");
  const recs = await session.recommendations({ limit: 3 });
  for (const item of recs.data ?? []) {
    console.log(`  ${item.name} — ${item.price.amount} ${item.price.currency}`);
  }

  await session.fulfilment.set({ type: "digital" });
  const placed = await session.place({ wallet_id: "wal_family_events" });
  console.log(`\nBooking: ${placed.data.status}`);
}

async function main() {
  await concertTickets();
  await festivalWeekend();
}

main().catch(console.error);
