/**
 * Home Services & Trades
 *
 * Demonstrates:
 * - Photo-based repair/job quoting (snap the problem)
 * - Voice-triggered emergency callouts
 * - Service booking with availability slots
 * - Multi-service bundles (annual boiler service + landlord certificate)
 * - Recurring service subscriptions
 *
 * Run:
 *   tsx verticals/home-services.ts
 */

import { createClient } from "../config.js";

async function emergencyCallout() {
  const hf = createClient();

  console.log("=== Emergency Plumber (Voice) ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_homeowner_33",
    input: {
      type: "voice",
      prompt:
        "I need an emergency plumber — there's a burst pipe under the kitchen sink, " +
        "water is spraying everywhere",
    },
    context: true, // home address, previous tradespeople, insurance
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} service(s)`);
  console.log(`Tradespeople: ${session.data.merchants.join(", ")}`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
    if (item.description) console.log(`    ${item.description}`);
  }

  // Emergency = delivery to home address, ASAP
  const methods = await session.fulfilment.methods();
  for (const m of methods.data ?? []) {
    console.log(`\n  ${m.label} — ETA: ${m.estimated_duration}`);
    const cost = m.cost ? `${m.cost.amount} ${m.cost.currency}` : "Included";
    console.log(`    Callout: ${cost}`);
  }

  await session.fulfilment.set({
    type: "delivery",
    shipping: {
      address: {
        line1: "22 Willow Road",
        city: "London",
        postal_code: "NW3 1TJ",
        country: "GB",
      },
      instructions: "Ring the bell — ground floor flat. Main stopcock is under the stairs.",
    },
  });

  const placed = await session.place({ wallet_id: "wal_homeowner_main" });
  console.log(`\nPlumber dispatched: ${placed.data.status}`);
}

async function repairFromPhoto() {
  const hf = createClient();

  console.log("\n\n=== Repair Quote from Photo ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_homeowner_33",
    input: {
      type: "photo",
      image_url: "https://example.com/cracked-bathroom-tile.jpg",
      hint: "Cracked tiles around the bath — about 6 tiles need replacing",
    },
    context: true,
    options: { price_optimise: true },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);

  console.log("\nQuote breakdown:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`Total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // ── Book a time slot ──────────────────────────────────

  console.log("\n--- Available slots ---");
  const slots = await session.fulfilment.slots({
    type: "delivery",
    date: "2025-06-20",
  });
  for (const slot of (slots.data ?? []).slice(0, 4)) {
    console.log(`  ${slot.date} ${slot.start_time}–${slot.end_time} [${slot.available ? "Open" : "Booked"}]`);
  }

  const chosen = (slots.data ?? []).find((s) => s.available);
  if (chosen) {
    await session.fulfilment.set({
      type: "delivery",
      slot_id: chosen.id,
      shipping: {
        address: {
          line1: "22 Willow Road",
          city: "London",
          postal_code: "NW3 1TJ",
          country: "GB",
        },
        instructions: "Access via side gate if no answer at front door",
      },
    });

    const placed = await session.place({ wallet_id: "wal_homeowner_main" });
    console.log(`\nRepair booked: ${placed.data.status}`);
  }
}

async function annualService() {
  const hf = createClient();

  console.log("\n\n=== Annual Boiler Service + Gas Certificate ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_landlord_77",
    input: {
      type: "text",
      prompt:
        "Book annual boiler service and landlord gas safety certificate " +
        "for my rental property at 14 Oak Avenue. " +
        "Needs to be done before the end of June for compliance.",
    },
    context: true,
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} services`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`Total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // Tenant will provide access — delivery to rental address
  await session.fulfilment.set({
    type: "delivery",
    shipping: {
      address: {
        line1: "14 Oak Avenue",
        city: "London",
        postal_code: "E17 4QR",
        country: "GB",
      },
      instructions: "Tenant will be home. Contact tenant: 07700 900888",
    },
  });

  const placed = await session.place({ wallet_id: "wal_landlord_props" });
  console.log(`\nService booked: ${placed.data.status}`);
}

async function main() {
  await emergencyCallout();
  await repairFromPhoto();
  await annualService();
}

main().catch(console.error);
