import "@typespec/http";
import "../common.tsp";

using TypeSpec.Http;

namespace HyperfoldCheckout.Checkout;

// ── Enums ───────────────────────────────────────────────

enum CheckoutStatus {
  CREATED,
  IN_PROGRESS,
  PAYMENT_PENDING,
  COMPLETED,
  CANCELLED,
  EXPIRED,
}

enum DeliveryMethod {
  SHIPPING,
  COLLECTION,
  DIGITAL,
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

// ── Delivery ────────────────────────────────────────────

model CollectionLocation {
  id: string;
  name: string;
  address: Address;
}

model DeliveryDetails {
  method: DeliveryMethod;
  address?: Address;
  collectionLocation?: CollectionLocation;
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

// ── Checkout Session ────────────────────────────────────

model CheckoutSessionSummary {
  id: string;
  status: CheckoutStatus;
  merchantId: string;
  itemCount: int32;
  subtotal: HyperfoldCheckout.BigDecimalString;
  currency: HyperfoldCheckout.Currency;
  createdAt: HyperfoldCheckout.Timestamp;
}

model CheckoutSessionDetails extends CheckoutSessionSummary {
  basket: BasketDetails;
  customer?: CustomerDetails;
  billing?: Address;
  delivery?: DeliveryDetails;
  payment?: PaymentResult;
  totals: OrderTotals;
  expiresAt?: HyperfoldCheckout.Timestamp;
  updatedAt: HyperfoldCheckout.Timestamp;
}
