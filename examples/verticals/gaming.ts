/**
 * Gaming & In-App Purchases
 *
 * Demonstrates:
 * - Voice-triggered in-game purchase (zero UI interruption)
 * - Virtual currency (coins, gems) as Money
 * - Auto-approval under spending limits
 * - Digital fulfilment (instant item delivery to inventory)
 * - Photo-based skin/cosmetic matching
 *
 * Run:
 *   tsx verticals/gaming.ts
 */

import { createClient } from "../config.js";

async function voicePurchase() {
  const hf = createClient();

  console.log("=== In-Game Voice Purchase ===\n");

  // ── Mid-game voice command ────────────────────────────
  // Player says "Buy the legendary sword pack" during gameplay.
  // The SDK resolves the item, checks wallet balance, and
  // auto-approves if under the player's spending limit.

  const session = await hf.checkout.sessions.create({
    user_id: "usr_gamer_x1",
    input: {
      type: "voice",
      prompt: "Buy the legendary sword pack",
    },
    context: true, // checks inventory, spending limits, wallet balance
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Status: ${session.data.status}`);
  console.log(`Resolved items: ${session.data.resolved_items}`);

  for (const item of session.data.basket.items) {
    console.log(`\nItem: ${item.name}`);
    console.log(`  Price: ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`\nTotal: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // Digital fulfilment — instant delivery to player inventory
  await session.fulfilment.set({ type: "digital" });

  // ── Auto-approve and place ────────────────────────────
  // Under spending limit — no confirmation prompt needed

  const placed = await session.place({
    wallet_id: "wal_gaming_x1",
  });

  console.log(`\nPayment: ${placed.data.payment?.status}`);
  console.log("Item delivered to inventory.");
}

async function seasonPass() {
  const hf = createClient();

  console.log("\n\n=== Season Pass Purchase ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_gamer_x1",
    input: {
      type: "text",
      prompt: "Get the Season 4 battle pass with the starter boost",
    },
    context: true,
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} items`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }

  // Add cosmetic via screenshot
  console.log("\n--- Adding cosmetic from screenshot ---");
  const withSkin = await session.items.add({
    input: {
      type: "photo",
      image_url: "https://example.com/game-screenshot-dragon-skin.png",
      hint: "The dragon armor skin the other player was wearing",
    },
  });
  console.log(`Items: ${withSkin.data.basket.item_count}`);
  console.log(`Total: ${withSkin.data.totals.total.amount} ${withSkin.data.totals.total.currency}`);

  await withSkin.fulfilment.set({ type: "digital" });
  const placed = await withSkin.place({ wallet_id: "wal_gaming_x1" });
  console.log(`\nOrder: ${placed.data.status}`);
}

async function giftPurchase() {
  const hf = createClient();

  console.log("\n\n=== Gift Purchase for Another Player ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_gamer_x1",
    input: {
      type: "text",
      prompt: "Gift the Diamond Pickaxe bundle to player DragonSlayer99",
    },
    context: true,
  });

  console.log(`Checkout: ${session.id}`);
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }

  await session.fulfilment.set({ type: "digital" });
  const placed = await session.place({ wallet_id: "wal_gaming_x1" });
  console.log(`Gift sent: ${placed.data.status}`);
}

async function main() {
  await voicePurchase();
  await seasonPass();
  await giftPurchase();
}

main().catch(console.error);
