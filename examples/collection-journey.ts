/**
 * Collection Journey
 *
 * Demonstrates a full click-and-collect checkout flow:
 * 1. Create checkout and add items
 * 2. Browse available collection time slots
 * 3. Set fulfilment with collection details (location, slot, collector info)
 * 4. Complete checkout
 *
 * Run:
 *   tsx collection-journey.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  console.log("=== Collection Journey ===\n");

  // ── Step 1: Create checkout and add items ─────────────

  console.log("Step 1: Creating checkout with items...");
  const session = await client.checkouts.create({
    merchantId: "merchant_123",
    items: [
      {
        productId: "prod_001",
        name: "Birthday Cake (Chocolate)",
        quantity: 1,
        unitPrice: "35.00",
      },
      {
        productId: "prod_002",
        name: "Party Candles",
        quantity: 2,
        unitPrice: "2.50",
      },
    ],
  });
  console.log(`  Checkout: ${session.id}`);
  console.log(`  Items: ${session.data.basket.itemCount}`);

  // ── Step 2: Set customer ──────────────────────────────

  console.log("\nStep 2: Setting customer...");
  const withCustomer = await session.setCustomer({
    email: "charlie@example.com",
    firstName: "Charlie",
    lastName: "Brown",
    phone: "+44 7700 900123",
  });

  // ── Step 3: Browse collection slots ───────────────────

  console.log("\nStep 3: Browsing available collection slots...");
  const slots = await withCustomer.collectionSlots({
    date: "2025-06-15",
    locationId: "loc_001",
  });
  console.log(`  Available slots for 2025-06-15:`);
  for (const slot of slots.data ?? []) {
    const status = slot.available ? "Available" : "Full";
    console.log(`    ${slot.startTime}–${slot.endTime} [${status}]`);
  }

  // Pick the first available slot
  const chosenSlot = (slots.data ?? []).find((s) => s.available);
  if (!chosenSlot) {
    console.log("  No available slots — try a different date.");
    return;
  }
  console.log(
    `  Selected slot: ${chosenSlot.startTime}–${chosenSlot.endTime}`,
  );

  // ── Step 4: Set fulfilment with collection details ────

  console.log("\nStep 4: Setting fulfilment (collection)...");
  const withCollection = await withCustomer.setFulfilment({
    method: "COLLECTION",
    collection: {
      locationId: "loc_001",
      slot: chosenSlot,
      collectorName: "Charlie Brown",
      collectorPhone: "+44 7700 900123",
      pickupInstructions: "I'll be wearing a yellow shirt",
    },
  });
  console.log("  Collection fulfilment set");
  console.log(
    `  Location: ${withCollection.data.fulfilment?.collection?.locationId}`,
  );

  // ── Step 5: Complete ──────────────────────────────────

  console.log("\nStep 5: Completing checkout...");
  const completed = await withCollection.complete({
    agenticPaymentToken: "apt_live_xxxxxxxxxxxxxxxxxxxx",
  });
  console.log(`  Status: ${completed.data.status}`);
  console.log(
    `  Total: ${completed.data.totals.total} ${completed.data.totals.currency}`,
  );
  if (completed.data.payment) {
    console.log(`  Payment: ${completed.data.payment.status}`);
  }
}

main().catch(console.error);
