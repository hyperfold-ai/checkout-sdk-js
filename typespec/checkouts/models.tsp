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

@doc("Fulfilment method type")
enum FulfilmentType {
  delivery,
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

// ── Fulfilment ──────────────────────────────────────────

@doc("An available fulfilment method for the current session")
model FulfilmentMethod {
  type: FulfilmentType;

  @doc("Human-readable label (e.g. 'Standard Delivery', 'Click & Collect')")
  label: string;

  description?: string;

  @doc("Estimated cost for this method — null when free")
  cost?: HyperfoldCheckout.Money;

  @doc("Estimated delivery/fulfilment time in ISO 8601 duration (e.g. PT2H, P2D)")
  estimated_duration?: string;

  @doc("Whether time-slot selection is required for this method")
  slots_required: boolean;

  @doc("Whether this method delivers instantly (typical for digital)")
  instant: boolean;
}

@doc("A location where items can be collected")
model FulfilmentLocation {
  id: string;
  name: string;
  address: Address;
}

@doc("An available time slot for a fulfilment method")
model FulfilmentSlot {
  id: string;

  @doc("Fulfilment method this slot belongs to")
  type: FulfilmentType;

  @doc("ISO-8601 date (e.g. 2025-06-15)")
  date: string;

  @doc("Time in HH:MM format (e.g. 09:00)")
  start_time: string;

  @doc("Time in HH:MM format (e.g. 10:00)")
  end_time: string;

  available: boolean;

  @doc("Collection/pickup location — present for collection and click_and_collect")
  location?: FulfilmentLocation;

  @doc("Cost specific to this slot — overrides method-level cost if present")
  cost?: HyperfoldCheckout.Money;
}

@doc("Shipping fulfilment details")
model ShippingDetails {
  address: Address;
  instructions?: string;
}

@doc("Collection fulfilment details")
model CollectionDetails {
  location_id: string;
  location?: FulfilmentLocation;
  slot?: FulfilmentSlot;
  collector_name?: string;
  collector_phone?: string;
  pickup_instructions?: string;
}

@doc("Fulfilment configuration for a checkout session")
model FulfilmentDetails {
  type: FulfilmentType;
  slot_id?: string;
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
