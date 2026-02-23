/**
 * Create Checkout Session
 *
 * Demonstrates both the fluent session API and the explicit-ID API:
 *
 * Fluent API (recommended):
 *   session.setCustomer(...), session.items.add(...), session.complete(...)
 *
 * Explicit-ID API (still available):
 *   client.checkouts.setCustomer(checkoutId, ...), client.checkouts.items.add(checkoutId, ...)
 *
 * Run:
 *   tsx create-checkout.ts
 */

import { createClient } from "./config.js";

async function fluentApiExample() {
  const client = createClient();

  console.log("=== Fluent Session API ===\n");

  // Step 1: Create a checkout session — returns a CheckoutSession
  console.log("Step 1: Creating checkout session...");
  const session = await client.checkouts.create({
    merchantId: "merchant_123",
    currency: "GBP",
    items: [
      {
        productId: "prod_001",
        name: "Organic Sourdough Bread",
        quantity: 2,
        unitPrice: "4.50",
      },
    ],
  });
  console.log(`  Created checkout: ${session.id}`);
  console.log(`  Status: ${session.data.status}`);
  console.log(
    `  Subtotal: ${session.data.totals.subtotal} ${session.data.totals.currency}`,
  );

  // Step 2: Add items — each call returns an updated CheckoutSession
  console.log("\nStep 2: Adding items to basket...");
  const withEggs = await session.items.add({
    productId: "prod_002",
    name: "Free-range Eggs (12 pack)",
    quantity: 1,
    unitPrice: "3.99",
  });
  console.log(`  Items in basket: ${withEggs.data.basket.itemCount}`);
  console.log(
    `  Subtotal: ${withEggs.data.totals.subtotal} ${withEggs.data.totals.currency}`,
  );

  // Step 3: Set customer details
  console.log("\nStep 3: Setting customer details...");
  const withCustomer = await withEggs.setCustomer({
    email: "alice@example.com",
    firstName: "Alice",
    lastName: "Smith",
    phone: "+44 7700 900000",
  });
  console.log("  Customer details set");

  // Step 4: Set delivery — shipping to home address
  console.log("\nStep 4: Setting delivery address...");
  const withDelivery = await withCustomer.setDelivery({
    method: "SHIPPING",
    address: {
      line1: "42 High Street",
      city: "London",
      postalCode: "SW1A 1AA",
      country: "GB",
    },
  });
  console.log("  Delivery address set");

  // Step 5: Complete checkout with agentic payment token
  console.log("\nStep 5: Completing checkout...");
  const completed = await withDelivery.complete({
    agenticPaymentToken: "apt_live_xxxxxxxxxxxxxxxxxxxx",
  });
  console.log(`  Status: ${completed.data.status}`);
  console.log(
    `  Total: ${completed.data.totals.total} ${completed.data.totals.currency}`,
  );
  if (completed.data.payment) {
    console.log(`  Payment status: ${completed.data.payment.status}`);
    console.log(`  Transaction ID: ${completed.data.payment.transactionId}`);
  }
}

async function explicitIdExample() {
  const client = createClient();

  console.log("\n=== Explicit-ID API (also available) ===\n");

  // The traditional API still works — pass checkoutId to each call
  const session = await client.checkouts.create({
    merchantId: "merchant_456",
    currency: "USD",
  });
  const checkoutId = session.id;
  console.log(`Created checkout: ${checkoutId}`);

  await client.checkouts.items.add(checkoutId, {
    productId: "prod_010",
    name: "Running Shoes",
    quantity: 1,
    unitPrice: "89.99",
  });

  await client.checkouts.setCustomer(checkoutId, {
    email: "bob@example.com",
  });

  await client.checkouts.setDelivery(checkoutId, {
    method: "SHIPPING",
    address: {
      line1: "123 Main St",
      city: "New York",
      state: "NY",
      postalCode: "10001",
      country: "US",
    },
  });

  await client.checkouts.complete(checkoutId, {
    agenticPaymentToken: "apt_live_xxxxxxxxxxxxxxxxxxxx",
  });

  console.log("Checkout completed via explicit-ID API");
}

async function main() {
  await fluentApiExample();
  await explicitIdExample();
}

main().catch(console.error);
