/**
 * Shared configuration for all examples.
 *
 * Environment variables:
 *   HYPERFOLD_CHECKOUT_API_KEY  — API key for authentication (required)
 *   HYPERFOLD_CHECKOUT_API_URL  — API base URL (default: https://checkout.api.hyperfold.io)
 */

import HyperfoldCheckout from "@hyperfold-ai/checkout-sdk";

export const API_URL =
  process.env.HYPERFOLD_CHECKOUT_API_URL ||
  "https://checkout.api.hyperfold.io";
export const API_KEY = process.env.HYPERFOLD_CHECKOUT_API_KEY || "";

export function createClient(): HyperfoldCheckout {
  if (!API_KEY) {
    console.error(
      "Error: HYPERFOLD_CHECKOUT_API_KEY environment variable is required.",
    );
    process.exit(1);
  }
  return new HyperfoldCheckout({
    baseUrl: API_URL,
    apiKey: API_KEY,
  });
}
