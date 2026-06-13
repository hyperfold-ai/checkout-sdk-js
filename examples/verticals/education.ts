/**
 * Education & Online Learning
 *
 * Demonstrates:
 * - Course enrollment from natural language
 * - Bundle and subscription purchases
 * - Certification exam booking with time slots
 * - Digital fulfilment (instant access)
 * - Photo-based textbook ordering (snap a syllabus)
 *
 * Run:
 *   tsx verticals/education.ts
 */

import { createClient } from "../config.js";

async function courseEnrollment() {
  const hf = createClient();

  console.log("=== Course Enrollment ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_student_08",
    input: {
      type: "text",
      prompt:
        "Enroll me in the Advanced Machine Learning specialisation — " +
        "all 4 courses. I want the certificate track, not audit.",
    },
    context: true, // student profile, completed courses, learning path
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Platform: ${session.data.merchants.join(", ")}`);
  console.log(`Resolved: ${session.data.resolved_items} courses`);

  console.log("\nCourses:");
  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`Total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // ── Recommendations ───────────────────────────────────

  console.log("\n--- Recommended add-ons ---");
  const recs = await session.recommendations({ limit: 3 });
  for (const item of recs.data ?? []) {
    console.log(`  ${item.name} — ${item.price.amount} ${item.price.currency}`);
    if (item.reason) console.log(`    ${item.reason}`);
  }

  // Instant access — digital fulfilment
  await session.fulfilment.set({ type: "digital" });

  const placed = await session.place({ wallet_id: "wal_student_edu" });
  console.log(`\nEnrolled: ${placed.data.status}`);
  console.log("Access granted immediately.");
}

async function examBooking() {
  const hf = createClient();

  console.log("\n\n=== Certification Exam Booking ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_student_08",
    input: {
      type: "text",
      prompt:
        "Book the AWS Solutions Architect Associate exam " +
        "at a test centre near Manchester, next available date",
    },
    context: true,
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} item(s)`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }

  // ── Browse exam slots ─────────────────────────────────

  console.log("\n--- Available exam slots ---");
  const slots = await session.fulfilment.slots({
    type: "collection",
    location_id: "loc_pearsonvue_manchester",
  });
  for (const slot of (slots.data ?? []).slice(0, 5)) {
    const loc = slot.location?.name ?? "";
    console.log(`  ${slot.date} ${slot.start_time}–${slot.end_time} at ${loc} [${slot.available ? "Open" : "Full"}]`);
  }

  const examSlot = (slots.data ?? []).find((s) => s.available);
  if (examSlot) {
    console.log(`\nSelected: ${examSlot.date} ${examSlot.start_time}`);
    await session.fulfilment.set({
      type: "collection",
      slot_id: examSlot.id,
      collection: {
        location_id: "loc_pearsonvue_manchester",
        collector_name: "Student Name",
        pickup_instructions: "Bring photo ID and booking confirmation",
      },
    });
  }

  const placed = await session.place({ wallet_id: "wal_student_edu" });
  console.log(`\nExam booked: ${placed.data.status}`);
}

async function textbooksFromSyllabus() {
  const hf = createClient();

  console.log("\n\n=== Textbooks from Syllabus Photo ===\n");

  const session = await hf.checkout.sessions.create({
    user_id: "usr_student_08",
    input: {
      type: "photo",
      image_url: "https://example.com/syllabus-page.jpg",
      hint: "Required textbooks listed under 'Essential Reading'",
    },
    context: true,
    options: { price_optimise: true },
  });

  console.log(`Checkout: ${session.id}`);
  console.log(`Resolved: ${session.data.resolved_items} textbooks`);

  for (const item of session.data.basket.items) {
    console.log(`  ${item.name} — ${item.unit_price.amount} ${item.unit_price.currency}`);
  }
  console.log(`Total: ${session.data.totals.total.amount} ${session.data.totals.total.currency}`);

  // Delivery to student address
  await session.fulfilment.set({
    type: "delivery",
    shipping: {
      address: {
        line1: "Flat 14, University Hall",
        city: "Manchester",
        postal_code: "M13 9PL",
        country: "GB",
      },
    },
  });

  const placed = await session.place({ wallet_id: "wal_student_edu" });
  console.log(`\nOrder placed: ${placed.data.status}`);
}

async function main() {
  await courseEnrollment();
  await examBooking();
  await textbooksFromSyllabus();
}

main().catch(console.error);
