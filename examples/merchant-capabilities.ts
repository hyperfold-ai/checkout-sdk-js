/**
 * Merchant Capabilities
 *
 * Demonstrates how to discover a merchant's checkout capabilities before
 * creating a checkout session — supported currencies, countries, payment
 * methods, delivery options, and features.
 *
 * Run:
 *   tsx merchant-capabilities.ts
 */

import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  const merchantId = "merchant_123";

  // ── Discover capabilities ───────────────────────────────

  console.log(`=== Capabilities for ${merchantId} ===\n`);

  const caps = await client.checkout.merchants.capabilities(merchantId);

  console.log("Supported currencies:");
  for (const currency of caps.data.currencies) {
    console.log(`  ${currency}`);
  }

  console.log("\nServing countries:");
  for (const country of caps.data.countries) {
    console.log(`  ${country}`);
  }

  console.log("\nPayment methods:");
  for (const method of caps.data.payment_methods) {
    console.log(`  ${method}`);
  }

  console.log("\nDelivery methods:");
  for (const method of caps.data.delivery_methods) {
    console.log(`  ${method}`);
  }

  console.log("\nFeatures:");
  for (const feature of caps.data.features) {
    console.log(`  ${feature}`);
  }

  // ── Use capabilities to create a checkout ───────────────

  console.log("\n=== Creating checkout with discovered settings ===\n");

  const preferredCurrency = caps.data.currencies[0];
  console.log(`Using currency: ${preferredCurrency}`);

  const session = await client.checkout.sessions.create({
    input: {
      type: "text",
      prompt: `Order from ${merchantId} in ${preferredCurrency}`,
    },
  });
  console.log(`Created checkout: ${session.id} (status: ${session.data.status})`);
}

main().catch(console.error);
