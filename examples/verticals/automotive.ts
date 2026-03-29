/**
 * Automotive & Vehicle Services
 *
 * Demonstrates:
 * - Photo-based damage assessment and repair booking
 * - Service booking with time-slot selection
 * - Parts ordering from vehicle identification
 * - Roadside assistance via voice
 * - Multi-service bundles (MOT + service + tyres)
 *
 * Run:
 *   tsx verticals/automotive.ts
 */

import { createClient } from "../config.js";

async function serviceBooking() {
  const hf = createClient();

  console.log("=== Car Service Booking ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_driver_22",
    input: {
      type: "text",
      prompt:
        "Book a full service and MOT for my 2021 VW Golf. " +
        "Also need front brake pads replaced — they're squeaking. " +
        "Next week if possible, drop off morning, pick up same day.",
    },
    context: true, // vehicle registration, service history
    options: {
      multi_merchant: false,
      price_optimise: true,
    },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Garage: ${session.data.merchants.join(", ")}`);
  console.log(`Resolved: ${session.data.resolved_items} services`);

  console.log("\nServices:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`Total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // ── Book a drop-off slot ──────────────────────────────

  console.log("\n--- Available slots ---");
  const slots = await session.fulfilment.slots({
    type: "collection",
    date: "2025-06-16",
  });
  for (const slot of (slots.data ?? []).slice(0, 4)) {
    const status = slot.available ? "Available" : "Full";
    console.log(`  ${slot.date} ${slot.start_time}–${slot.end_time} [${status}]`);
  }

  const morningSlot = (slots.data ?? []).find(
    (s) => s.available && s.start_time < "10:00",
  );
  if (morningSlot) {
    console.log(`\nSelected: ${morningSlot.date} ${morningSlot.start_time}`);
    await session.fulfilment.set({
      type: "collection",
      slot_id: morningSlot.id,
      collection: {
        location_id: morningSlot.location?.id ?? "loc_garage_1",
        collector_name: "Vehicle Owner",
        pickup_instructions: "Keys will be left at reception",
      },
    });
  }

  const placed = await session.place({ wallet_id: "wal_driver_auto" });
  console.log(`\nBooking confirmed: ${placed.data.status}`);
}

async function damageAssessment() {
  const hf = createClient();

  console.log("\n\n=== Damage Assessment (Photo) ===\n");

  // ── Photo of car damage for repair quote ──────────────

  const session = await hf.checkout.sessions.create({
    user_id: "usr_driver_22",
    input: {
      type: "photo",
      image_url: "https://example.com/car-bumper-scratch.jpg",
      hint: "Scratch on the rear bumper, passenger side",
    },
    context: true, // vehicle details, insurance info
    options: { price_optimise: true },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);

  console.log("\nRepair estimate:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`Estimated total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // Customer can approve or get more quotes
  console.log("\nApproving repair...");
  const slots = await session.fulfilment.slots({
    type: "collection",
    date: "2025-06-18",
  });
  const slot = (slots.data ?? []).find((s) => s.available);
  if (slot) {
    await session.fulfilment.set({
      type: "collection",
      slot_id: slot.id,
      collection: {
        location_id: slot.location?.id ?? "loc_bodyshop_1",
        collector_name: "Vehicle Owner",
      },
    });
    const placed = await session.place({ wallet_id: "wal_driver_auto" });
    console.log(`Repair booked: ${placed.data.status}`);
  }
}

async function roadsideAssistance() {
  const hf = createClient();

  console.log("\n\n=== Roadside Assistance (Voice) ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_driver_22",
    input: {
      type: "voice",
      prompt: "I've got a flat tyre on the M25 near junction 10, need roadside assistance",
    },
    context: true, // location from device, vehicle details, membership
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} service(s)`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }

  // Roadside assistance is delivered to location — hybrid fulfilment
  await session.fulfilment.set({
    type: "delivery",
    shipping: {
      address: { line1: "M25 Junction 10 hard shoulder", city: "Surrey", postal_code: "KT11", country: "GB" },
      instructions: "Silver VW Golf, hazard lights on",
    },
  });

  const placed = await session.place({ wallet_id: "wal_driver_auto" });
  console.log(`\nAssistance dispatched: ${placed.data.status}`);
}

async function main() {
  await serviceBooking();
  await damageAssessment();
  await roadsideAssistance();
}

main().catch(console.error);
