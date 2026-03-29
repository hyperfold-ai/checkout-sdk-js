/**
 * B2B Wholesale & Procurement
 *
 * Demonstrates:
 * - Bulk ordering from natural language
 * - Photo-based inventory replenishment (scan empty shelves)
 * - Purchase order approval workflows
 * - Multi-supplier price optimisation
 * - Delivery scheduling for business addresses
 *
 * Run:
 *   tsx verticals/b2b-wholesale.ts
 */

import { createClient } from "../config.js";

async function bulkOrder() {
  const hf = createClient();

  console.log("=== Bulk Wholesale Order ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_procurement_01",
    input: {
      type: "text",
      prompt:
        "Order 500 units of A4 copy paper, 200 packs of ballpoint pens (black), " +
        "50 boxes of staples, and 100 manila folders. " +
        "Best price across approved suppliers.",
    },
    context: true, // approved supplier list, budget limits, past POs
    options: {
      multi_merchant: true,
      price_optimise: true,
    },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Suppliers: ${session.data.merchants.join(", ")}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);

  console.log("\nOrder breakdown:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} × ${item.quantity}`);
    console.log(`    Unit: ${item.unit_price.amount} ${item.unit_price.currency} | Total: ${item.total_price.amount} ${item.total_price.currency}`);
  }
  console.log(`\nOrder total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // ── Business delivery ─────────────────────────────────

  const slots = await session.fulfilment.slots({
    type: "delivery",
    date: "2025-06-20",
  });
  const businessHours = (slots.data ?? []).find(
    (s) => s.available && s.start_time >= "09:00" && s.end_time <= "17:00",
  );

  await session.fulfilment.set({
    type: "delivery",
    slot_id: businessHours?.id,
    shipping: {
      address: {
        line1: "Unit 7, Enterprise Business Park",
        city: "Birmingham",
        postal_code: "B1 2RA",
        country: "GB",
      },
      instructions: "Goods-in entrance, ask for warehouse manager",
    },
  });

  await session.setBilling({
    address: {
      line1: "Unit 7, Enterprise Business Park",
      city: "Birmingham",
      postal_code: "B1 2RA",
      country: "GB",
    },
    company_name: "Acme Corp Ltd",
    tax_id: "GB123456789",
  });

  const placed = await session.place({
    wallet_id: "wal_acme_procurement",
    split_by_merchant: true,
  });
  console.log(`\nPO raised: ${placed.data.status}`);
}

async function shelfReplenishment() {
  const hf = createClient();

  console.log("\n\n=== Shelf Replenishment (Photo) ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_store_mgr_05",
    input: {
      type: "photo",
      image_url: "https://example.com/empty-shelf-dairy-aisle.jpg",
      hint: "Dairy aisle — restock everything that's low or empty",
    },
    context: true, // store planogram, supplier contracts, par levels
    options: { multi_merchant: true },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} SKUs to restock`);
  console.log(`Suppliers: ${session.data.merchants.join(", ")}`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} × ${item.quantity} — ${item.total_price.amount} ${item.total_price.currency}`);
  }
  console.log(`Total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  await session.fulfilment.set({
    type: "delivery",
    shipping: {
      address: {
        line1: "Fresh Mart, 55 High Street",
        city: "Bristol",
        postal_code: "BS1 4AQ",
        country: "GB",
      },
      instructions: "Deliver to cold storage entrance before 6 AM",
    },
  });

  const placed = await session.place({
    wallet_id: "wal_freshmart_stock",
    split_by_merchant: true,
  });
  console.log(`\nRestock order: ${placed.data.status}`);
}

async function main() {
  await bulkOrder();
  await shelfReplenishment();
}

main().catch(console.error);
