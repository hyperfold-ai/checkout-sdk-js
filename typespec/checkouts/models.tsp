import "@typespec/http";
import "../common.tsp";

using TypeSpec.Http;

namespace HyperfoldCheckout.Checkout;

// ── Enums ───────────────────────────────────────────────

enum CheckoutStatus {
  created,
  priced,
  placed,
  fulfilled,
}

enum DeliveryMethod {
  shipping,
  collection,
  digital,
  click_and_collect,
}

enum PaymentStatus {
  pending,
  authorized,
  captured,
  failed,
  refunded,
}

// ── Address ─────────────────────────────────────────────

model Address {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postal_code: string;

  @doc("ISO 3166-1 alpha-2 country code")
  country: string;
}

// ── Customer ────────────────────────────────────────────

model CustomerDetails {
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
}

// ── Billing ─────────────────────────────────────────────

model BillingDetails {
  address: Address;
  company_name?: string;
  tax_id?: string;
}

// ── Shipping ────────────────────────────────────────────

model ShippingDetails {
  address: Address;
  instructions?: string;
}

// ── Collection ──────────────────────────────────────────

model CollectionLocation {
  id: string;
  name: string;
  address: Address;
}

model CollectionSlot {
  id: string;

  @doc("ISO-8601 date (e.g. 2025-06-15)")
  date: string;

  @doc("Time in HH:MM format (e.g. 09:00)")
  start_time: string;

  @doc("Time in HH:MM format (e.g. 10:00)")
  end_time: string;

  available: boolean;
}

model CollectionDetails {
  location_id: string;
  location?: CollectionLocation;
  slot?: CollectionSlot;
  collector_name?: string;
  collector_phone?: string;
  pickup_instructions?: string;
}

// ── Fulfilment ──────────────────────────────────────────

model FulfilmentDetails {
  method: DeliveryMethod;
  shipping?: ShippingDetails;
  collection?: CollectionDetails;
}

// ── Basket ──────────────────────────────────────────────

model BasketItem {
  id: string;
  catalogue_id?: string;
  product_id?: string;
  service_id?: string;
  name: string;
  description?: string;
  quantity: int32;
  unit_price: HyperfoldCheckout.Money;
  total_price: HyperfoldCheckout.Money;
  metadata?: HyperfoldCheckout.StringMap;
}

model BasketDetails {
  items: BasketItem[];
  item_count: int32;
  subtotal: HyperfoldCheckout.Money;
}

// ── Totals ──────────────────────────────────────────────

model OrderTotals {
  subtotal: HyperfoldCheckout.Money;
  tax?: HyperfoldCheckout.Money;
  shipping?: HyperfoldCheckout.Money;
  discount?: HyperfoldCheckout.Money;
  total: HyperfoldCheckout.Money;
}

// ── Payment ─────────────────────────────────────────────

model PaymentResult {
  status: PaymentStatus;
  transaction_id?: string;
  amount: HyperfoldCheckout.Money;
}

// ── Recommendations ─────────────────────────────────────

model RecommendedItem {
  product_id?: string;
  service_id?: string;
  name: string;
  description?: string;
  price: HyperfoldCheckout.Money;
  image_url?: string;

  @doc("Reason this item is recommended (e.g. 'Frequently bought together')")
  reason?: string;
}

// ── Catalogue Item Input (direct SKU-level add) ────────

@doc("Direct item reference by catalogue ID")
model CatalogueItemInput {
  catalogue_id: string;
  quantity: int32;
}

// ── Checkout Session ────────────────────────────────────

model CheckoutSessionSummary {
  @doc("Checkout session ID, prefixed with chk_")
  id: string;

  status: CheckoutStatus;
  user_id?: string;
  resolved_items: int32;
  merchants: string[];
  total: HyperfoldCheckout.Money;
  created_at: HyperfoldCheckout.Timestamp;
}

model CheckoutSessionDetails extends CheckoutSessionSummary {
  basket: BasketDetails;
  customer?: CustomerDetails;
  billing?: BillingDetails;
  fulfilment?: FulfilmentDetails;
  payment?: PaymentResult;
  totals: OrderTotals;
  recommendations?: RecommendedItem[];
  options?: HyperfoldCheckout.CheckoutOptions;
  updated_at: HyperfoldCheckout.Timestamp;
  expires_at?: HyperfoldCheckout.Timestamp;
}
