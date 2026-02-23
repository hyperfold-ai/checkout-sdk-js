import "@typespec/http";
import "../common.tsp";

using TypeSpec.Http;

namespace HyperfoldCheckout.Checkout;

// ── Enums ───────────────────────────────────────────────

enum CheckoutStatus {
  OPEN,
  READY,
  PAYMENT_PENDING,
  COMPLETED,
  CANCELLED,
  EXPIRED,
}

enum DeliveryMethod {
  SHIPPING,
  COLLECTION,
  DIGITAL,
  CLICK_AND_COLLECT,
}

enum PaymentStatus {
  PENDING,
  AUTHORIZED,
  CAPTURED,
  FAILED,
  REFUNDED,
}

// ── Address ─────────────────────────────────────────────

model Address {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;

  @doc("ISO 3166-1 alpha-2 country code")
  country: string;
}

// ── Customer ────────────────────────────────────────────

model CustomerDetails {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

// ── Billing ─────────────────────────────────────────────

model BillingDetails {
  address: Address;
  companyName?: string;
  taxId?: string;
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
  startTime: string;

  @doc("Time in HH:MM format (e.g. 10:00)")
  endTime: string;

  available: boolean;
}

model CollectionDetails {
  locationId: string;
  location?: CollectionLocation;
  slot?: CollectionSlot;
  collectorName?: string;
  collectorPhone?: string;
  pickupInstructions?: string;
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
  productId?: string;
  serviceId?: string;
  name: string;
  description?: string;
  quantity: int32;
  unitPrice: HyperfoldCheckout.BigDecimalString;
  totalPrice: HyperfoldCheckout.BigDecimalString;
  currency: HyperfoldCheckout.Currency;
  metadata?: HyperfoldCheckout.StringMap;
}

model BasketDetails {
  items: BasketItem[];
  itemCount: int32;
  subtotal: HyperfoldCheckout.BigDecimalString;
  currency: HyperfoldCheckout.Currency;
}

// ── Totals ──────────────────────────────────────────────

model OrderTotals {
  subtotal: HyperfoldCheckout.BigDecimalString;
  tax?: HyperfoldCheckout.BigDecimalString;
  shipping?: HyperfoldCheckout.BigDecimalString;
  discount?: HyperfoldCheckout.BigDecimalString;
  total: HyperfoldCheckout.BigDecimalString;
  currency: HyperfoldCheckout.Currency;
}

// ── Payment ─────────────────────────────────────────────

model PaymentResult {
  status: PaymentStatus;
  transactionId?: string;
  amount: HyperfoldCheckout.BigDecimalString;
  currency: HyperfoldCheckout.Currency;
}

// ── Recommendations ─────────────────────────────────────

model RecommendedItem {
  productId?: string;
  serviceId?: string;
  name: string;
  description?: string;
  price: HyperfoldCheckout.BigDecimalString;
  currency: HyperfoldCheckout.Currency;
  imageUrl?: string;

  @doc("Reason this item is recommended (e.g. 'Frequently bought together')")
  reason?: string;
}

// ── Checkout Session ────────────────────────────────────

model CheckoutSessionSummary {
  id: string;
  status: CheckoutStatus;
  merchantId: string;
  itemCount: int32;
  subtotal: HyperfoldCheckout.BigDecimalString;
  currency?: HyperfoldCheckout.Currency;
  createdAt: HyperfoldCheckout.Timestamp;
}

model CheckoutSessionDetails extends CheckoutSessionSummary {
  basket: BasketDetails;
  customer?: CustomerDetails;
  billing?: BillingDetails;
  fulfilment?: FulfilmentDetails;
  payment?: PaymentResult;
  totals: OrderTotals;
  recommendations?: RecommendedItem[];
  lockedAt?: HyperfoldCheckout.Timestamp;
  expiresAt?: HyperfoldCheckout.Timestamp;
  updatedAt: HyperfoldCheckout.Timestamp;
}
