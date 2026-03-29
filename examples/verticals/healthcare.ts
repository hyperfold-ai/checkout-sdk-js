/**
 * Healthcare & Pharmacy
 *
 * Demonstrates:
 * - Photo-based prescription ordering (snap a prescription)
 * - Repeat prescription reordering via prompt
 * - Pharmacy collection with slot booking
 * - Delivery of over-the-counter items
 * - Context-aware drug interaction checks
 *
 * Run:
 *   tsx verticals/healthcare.ts
 */

import { createClient } from "../config.js";

async function prescriptionFromPhoto() {
  const hf = createClient();

  console.log("=== Prescription Order (Photo) ===\n");

  // ── Snap a photo of a prescription ────────────────────

  const session = await hf.checkout.sessions.create({
    user_id: "usr_patient_31",
    input: {
      type: "photo",
      image_url: "https://example.com/prescription-scan.jpg",
      hint: "NHS prescription from Dr. Patel, dated today",
    },
    context: true, // patient profile, existing medications, allergies
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);
  console.log(`Pharmacy: ${session.data.merchants.join(", ")}`);

  console.log("\nPrescription items:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} × ${item.quantity}`);
    console.log(`    ${item.unit_price.amount} ${item.unit_price.currency}`);
  }

  // ── Add OTC items via prompt ──────────────────────────

  console.log("\n--- Adding OTC items ---");
  const withOtc = await session.items.add({
    input: {
      type: "text",
      prompt: "Also add paracetamol 500mg and vitamin D supplements",
    },
  });
  console.log(`Items: ${withOtc.data.basket.item_count}`);

  // ── Collection from pharmacy ──────────────────────────

  console.log("\n--- Pharmacy collection ---");
  const methods = await withOtc.fulfilment.methods();
  for (const m of methods.data ?? []) {
    const cost = m.cost ? `${m.cost.amount} ${m.cost.currency}` : "Free";
    console.log(`  ${m.label} — ${cost}, ready in ${m.estimated_duration ?? "N/A"}`);
  }

  const collectionSlots = await withOtc.fulfilment.slots({
    type: "collection",
    location_id: "loc_boots_kings_cross",
  });
  const nextAvailable = (collectionSlots.data ?? []).find((s) => s.available);
  if (nextAvailable) {
    console.log(`\nCollecting at ${nextAvailable.location?.name}`);
    console.log(`  Ready: ${nextAvailable.start_time}–${nextAvailable.end_time}`);
  }

  const withCollection = await withOtc.fulfilment.set({
    type: "collection",
    slot_id: nextAvailable?.id,
    collection: {
      location_id: "loc_boots_kings_cross",
      collector_name: "Patient Name",
      pickup_instructions: "Prescription counter, bring photo ID",
    },
  });

  const ready = await withCollection.setCustomer({
    email: "patient@example.com",
    first_name: "NHS",
    last_name: "Patient",
    phone: "+44 7700 900444",
  });

  const placed = await ready.place({ wallet_id: "wal_patient_nhs" });
  console.log(`\nOrder placed: ${placed.data.status}`);
  console.log(`Total: ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`);
}

async function repeatPrescription() {
  const hf = createClient();

  console.log("\n\n=== Repeat Prescription Reorder ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_patient_31",
    input: {
      type: "text",
      prompt: "Reorder my usual monthly prescriptions",
    },
    context: true, // pulls from prescription history
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items (from history)`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} × ${item.quantity}`);
  }

  // Home delivery for repeat prescriptions
  await session.fulfilment.set({
    type: "delivery",
    shipping: {
      address: {
        line1: "88 Camden Road",
        city: "London",
        postal_code: "NW1 9EA",
        country: "GB",
      },
      instructions: "Leave with reception if not home",
    },
  });

  const placed = await session.place({ wallet_id: "wal_patient_nhs" });
  console.log(`\nOrder placed: ${placed.data.status}`);
}

async function main() {
  await prescriptionFromPhoto();
  await repeatPrescription();
}

main().catch(console.error);
