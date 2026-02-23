/**
 * Create Checkout Session
 *
 * Demonstrates the full checkout flow:
 *   1. Create a checkout session
 *   2. Add items to the basket
 *   3. Set customer details
 *   4. Set delivery information
 *   5. Complete the checkout with an agentic payment token
 *
 * Run:
 *   tsx create-checkout.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // Step 1: Create a checkout session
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
  const checkoutId = session.data.id;
  console.log(`  Created checkout: ${checkoutId}`);
  console.log(`  Status: ${session.data.status}`);
  console.log(
    `  Subtotal: ${session.data.totals.subtotal} ${session.data.totals.currency}`,
  );

  // Step 2: Add more items to the basket
  console.log("\nStep 2: Adding items to basket...");
  const updated = await client.checkouts.items.add(checkoutId, {
    productId: "prod_002",
    name: "Free-range Eggs (12 pack)",
    quantity: 1,
    unitPrice: "3.99",
  });
  console.log(`  Items in basket: ${updated.data.basket.itemCount}`);
  console.log(
    `  Subtotal: ${updated.data.totals.subtotal} ${updated.data.totals.currency}`,
  );

  // Step 3: Set customer details
  console.log("\nStep 3: Setting customer details...");
  await client.checkouts.setCustomer(checkoutId, {
    email: "alice@example.com",
    firstName: "Alice",
    lastName: "Smith",
    phone: "+44 7700 900000",
  });
  console.log("  Customer details set");

  // Step 4: Set delivery — shipping to home address
  console.log("\nStep 4: Setting delivery address...");
  await client.checkouts.setDelivery(checkoutId, {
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
  const completed = await client.checkouts.complete(checkoutId, {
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

main().catch(console.error);
