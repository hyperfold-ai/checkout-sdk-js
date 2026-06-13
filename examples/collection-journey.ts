/**
 * Fulfilment Journey
 *
 * Demonstrates the fulfilment workflow:
 * 1. Create checkout with prompt
 * 2. Discover available fulfilment methods
 * 3. Browse available time slots for a method
 * 4. Set fulfilment with selected slot
 * 5. Place order
 *
 * Run:
 *   tsx collection-journey.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  console.log("=== Fulfilment Journey ===\n");

  // ── Step 1: Create checkout with prompt ──────────────

  console.log("Step 1: Creating checkout...");
  const session = await client.checkout.sessions.create({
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

  // ── Step 3: Discover available fulfilment methods ─────

  console.log("\nStep 3: Discovering fulfilment methods...");
  const methods = await withCustomer.fulfilment.methods();
  for (const method of methods.data ?? []) {
    const cost = method.cost
      ? `${method.cost.amount} ${method.cost.currency}`
      : "Free";
    console.log(`  ${method.label} (${method.type}) — ${cost}`);
    console.log(`    Slots required: ${method.slots_required}, Instant: ${method.instant}`);
    if (method.estimated_duration) {
      console.log(`    Estimated: ${method.estimated_duration}`);
    }
  }

  // ── Step 4: Browse slots for collection ───────────────

  console.log("\nStep 4: Browsing collection slots...");
  const slots = await withCustomer.fulfilment.slots({
    type: "collection",
    date: "2025-06-15",
    location_id: "loc_001",
  });
  console.log(`  Available slots for 2025-06-15:`);
  for (const slot of slots.data ?? []) {
    const status = slot.available ? "Available" : "Full";
    const loc = slot.location ? ` at ${slot.location.name}` : "";
    console.log(`    ${slot.start_time}–${slot.end_time}${loc} [${status}]`);
  }

  // Pick the first available slot
  const chosenSlot = (slots.data ?? []).find((s) => s.available);
  if (!chosenSlot) {
    console.log("  No available slots — trying delivery instead...");

    // Fall back to delivery slots
    const deliverySlots = await withCustomer.fulfilment.slots({
      type: "delivery",
      date: "2025-06-15",
    });
    const deliverySlot = (deliverySlots.data ?? []).find((s) => s.available);
    if (!deliverySlot) {
      console.log("  No delivery slots either — try a different date.");
      return;
    }

    console.log(`  Selected delivery: ${deliverySlot.start_time}–${deliverySlot.end_time}`);
    const withDelivery = await withCustomer.fulfilment.set({
      type: "delivery",
      slot_id: deliverySlot.id,
      shipping: {
        address: {
          line1: "42 High Street",
          city: "London",
          postal_code: "SW1A 1AA",
          country: "GB",
        },
      },
    });
    console.log("  Delivery fulfilment set");

    const placed = await withDelivery.place({ wallet_id: "wal_7kx9m2" });
    console.log(`  Order placed: ${placed.data.status}`);
    return;
  }

  console.log(
    `  Selected slot: ${chosenSlot.start_time}–${chosenSlot.end_time}`,
  );

  // ── Step 5: Set fulfilment with collection details ────

  console.log("\nStep 5: Setting fulfilment (collection)...");
  const withCollection = await withCustomer.fulfilment.set({
    type: "collection",
    slot_id: chosenSlot.id,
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

  // ── Step 6: Place order ──────────────────────────────

  console.log("\nStep 6: Placing order...");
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
