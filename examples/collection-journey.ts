/**
 * Collection Journey
 *
 * Demonstrates a full click-and-collect checkout flow:
 * 1. Create checkout with prompt
 * 2. Browse available collection time slots
 * 3. Set fulfilment with collection details (location, slot, collector info)
 * 4. Place order
 *
 * Run:
 *   tsx collection-journey.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  console.log("=== Collection Journey ===\n");

  // ── Step 1: Create checkout with prompt ──────────────

  console.log("Step 1: Creating checkout...");
  const session = await client.checkout.create({
    user_id: "usr_charlie",
    input: {
      type: "text",
      prompt: "A chocolate birthday cake and two packs of party candles",
    },
    context: true,
  });
  console.log(`  Checkout: ${session.id}`);
  console.log(`  Resolved items: ${session.data.resolved_items}`);

  // ── Step 2: Set customer ──────────────────────────────

  console.log("\nStep 2: Setting customer...");
  const withCustomer = await session.setCustomer({
    email: "charlie@example.com",
    first_name: "Charlie",
    last_name: "Brown",
    phone: "+44 7700 900123",
  });

  // ── Step 3: Browse collection slots ───────────────────

  console.log("\nStep 3: Browsing available collection slots...");
  const slots = await withCustomer.collectionSlots({
    date: "2025-06-15",
    location_id: "loc_001",
  });
  console.log(`  Available slots for 2025-06-15:`);
  for (const slot of slots.data ?? []) {
    const status = slot.available ? "Available" : "Full";
    console.log(`    ${slot.start_time}–${slot.end_time} [${status}]`);
  }

  // Pick the first available slot
  const chosenSlot = (slots.data ?? []).find((s) => s.available);
  if (!chosenSlot) {
    console.log("  No available slots — try a different date.");
    return;
  }
  console.log(
    `  Selected slot: ${chosenSlot.start_time}–${chosenSlot.end_time}`,
  );

  // ── Step 4: Set fulfilment with collection details ────

  console.log("\nStep 4: Setting fulfilment (collection)...");
  const withCollection = await withCustomer.setFulfilment({
    method: "collection",
    collection: {
      location_id: "loc_001",
      slot: chosenSlot,
      collector_name: "Charlie Brown",
      collector_phone: "+44 7700 900123",
      pickup_instructions: "I'll be wearing a yellow shirt",
    },
  });
  console.log("  Collection fulfilment set");
  console.log(
    `  Location: ${withCollection.data.fulfilment?.collection?.location_id}`,
  );

  // ── Step 5: Place order ──────────────────────────────

  console.log("\nStep 5: Placing order...");
  const placed = await withCollection.place({
    wallet_id: "wal_7kx9m2",
  });
  console.log(`  Status: ${placed.data.status}`);
  console.log(
    `  Total: ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`,
  );
  if (placed.data.payment) {
    console.log(`  Payment: ${placed.data.payment.status}`);
  }
}

main().catch(console.error);
