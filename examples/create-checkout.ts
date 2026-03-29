/**
 * Create Checkout Session
 *
 * Demonstrates prompt-first checkout creation, the fluent session API,
 * and the explicit-ID API:
 *
 * Fluent API (recommended):
 *   session.setCustomer(...), session.items.add(...), session.place(...)
 *
 * Explicit-ID API (still available):
 *   client.checkout.sessions.setCustomer(sessionId, ...), client.checkout.sessions.items.add(sessionId, ...)
 *
 * Run:
 *   tsx create-checkout.ts
 */

import { createClient } from "./config.js";

async function promptFirstExample() {
  const client = createClient();

  console.log("=== Prompt-First Checkout ===\n");

  // Step 1: Create checkout with a natural-language prompt
  console.log("Step 1: Creating checkout from prompt...");
  const session = await client.checkout.sessions.create({
    user_id: "usr_abc123",
    input: {
      type: "text",
      prompt: "Order my usual weekly groceries for Saturday",
    },
    context: true,
    options: {
      multi_merchant: true,
      price_optimise: true,
      delivery_window: "saturday_am",
    },
  });
  console.log(`  Created checkout: ${session.id}`);
  console.log(`  Status: ${session.data.status}`);
  console.log(`  Resolved items: ${session.data.resolved_items}`);
  console.log(`  Merchants: ${session.data.merchants.join(", ")}`);

  // Step 2: Add items via image input
  console.log("\nStep 2: Adding items from a photo...");
  const withPhoto = await session.items.add({
    input: {
      type: "photo",
      image_url: "https://example.com/shopping-list.jpg",
      hint: "Items from the top shelf",
    },
  });
  console.log(`  Items in basket: ${withPhoto.data.basket.item_count}`);

  // Step 3: Direct update — add/remove by catalogue ID
  console.log("\nStep 3: Updating basket directly...");
  const updated = await withPhoto.update({
    add: [{ catalogue_id: "cat_milk_oat", quantity: 2 }],
    remove: ["cat_bread_white"],
    delivery_window: "saturday_pm",
  });
  console.log(`  Items: ${updated.data.basket.item_count}`);
  console.log(`  Total: ${updated.data.total.amount} (${updated.data.total.currency})`);

  // Step 4: Set customer details
  console.log("\nStep 4: Setting customer details...");
  const withCustomer = await updated.setCustomer({
    email: "alice@example.com",
    first_name: "Alice",
    last_name: "Smith",
    phone: "+44 7700 900000",
  });
  console.log("  Customer details set");

  // Step 5: Set billing
  console.log("\nStep 5: Setting billing address...");
  const withBilling = await withCustomer.setBilling({
    address: {
      line1: "42 High Street",
      city: "London",
      postal_code: "SW1A 1AA",
      country: "GB",
    },
  });
  console.log("  Billing address set");

  // Step 6: Set fulfilment — shipping
  console.log("\nStep 6: Setting fulfilment (shipping)...");
  const withFulfilment = await withBilling.fulfilment.set({
    type: "delivery",
    shipping: {
      address: {
        line1: "42 High Street",
        city: "London",
        postal_code: "SW1A 1AA",
        country: "GB",
      },
      instructions: "Leave at the door",
    },
  });
  console.log("  Fulfilment set to delivery");

  // Step 7: Check recommendations
  console.log("\nStep 7: Checking recommendations...");
  const recs = await withFulfilment.recommendations({ limit: 3 });
  for (const item of recs.data ?? []) {
    console.log(`  Recommended: ${item.name} — ${item.price.amount} ${item.price.currency} (${item.reason})`);
  }

  // Step 8: Place order
  console.log("\nStep 8: Placing order...");
  const placed = await withFulfilment.place({
    wallet_id: "wal_7kx9m2",
    split_by_merchant: true,
  });
  console.log(`  Status: ${placed.data.status}`);
  console.log(`  Total: ${placed.data.totals.total.amount} ${placed.data.totals.total.currency}`);
  if (placed.data.payment) {
    console.log(`  Payment status: ${placed.data.payment.status}`);
    console.log(`  Transaction ID: ${placed.data.payment.transaction_id}`);
  }
}

async function explicitIdExample() {
  const client = createClient();

  console.log("\n=== Explicit-ID API (also available) ===\n");

  const session = await client.checkout.sessions.create({
    input: {
      type: "text",
      prompt: "I need a pair of running shoes, size 10",
    },
  });
  const sessionId = session.id;
  console.log(`Created checkout: ${sessionId}`);

  await client.checkout.sessions.items.add(sessionId, {
    items: [
      {
        product_id: "prod_010",
        name: "Running Shoes",
        quantity: 1,
        unit_price: { amount: 8999, currency: "USD" },
      },
    ],
  });

  await client.checkout.sessions.setCustomer(sessionId, {
    email: "bob@example.com",
  });

  await client.checkout.sessions.setBilling(sessionId, {
    address: {
      line1: "123 Main St",
      city: "New York",
      postal_code: "10001",
      country: "US",
    },
  });

  await client.checkout.sessions.fulfilment.set(sessionId, {
    type: "delivery",
    shipping: {
      address: {
        line1: "123 Main St",
        city: "New York",
        postal_code: "10001",
        country: "US",
      },
    },
  });

  await client.checkout.sessions.place(sessionId, {
    wallet_id: "wal_9ab3x1",
  });

  console.log("Order placed via explicit-ID API");
}

async function main() {
  await promptFirstExample();
  await explicitIdExample();
}

main().catch(console.error);
