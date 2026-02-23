/**
 * Error Handling
 *
 * Demonstrates how to catch and inspect SDK errors.
 *
 * Run:
 *   tsx error-handling.ts
 */

import { HyperfoldCheckoutError } from "@hyperfold-ai/checkout-sdk";
import { createClient } from "./config.js";

async function main() {
  const client = createClient();

  // 404 — Resource not found
  console.log("Fetching a non-existent checkout session...");
  try {
    await client.checkouts.get("nonexistent");
  } catch (error) {
    if (error instanceof HyperfoldCheckoutError) {
      console.log(`HyperfoldCheckoutError (${error.status}): ${error.message}`);
      console.log("Response body:", error.body);
    } else {
      console.log(`Unexpected error: ${error}`);
    }
  }

  // 400 — Validation error
  console.log("\nCreating checkout with invalid data...");
  try {
    await client.checkouts.create({
      merchantId: "",
      currency: "INVALID" as never,
    });
  } catch (error) {
    if (error instanceof HyperfoldCheckoutError) {
      console.log(`HyperfoldCheckoutError (${error.status}): ${error.message}`);
      console.log("Response body:", error.body);
    }
  }

  // Per-request API key override
  console.log("\nUsing per-request API key override...");
  try {
    await client.merchants.search({ query: "test" }, { apiKey: "invalid-key" });
  } catch (error) {
    if (error instanceof HyperfoldCheckoutError) {
      console.log(`HyperfoldCheckoutError (${error.status}): ${error.message}`);
    }
  }
}

main().catch(console.error);
