import "@typespec/http";
import "../common.tsp";

using TypeSpec.Http;

namespace HyperfoldCheckout.Merchant;

model OperatingHours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

model MerchantAddress {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

model MerchantSummary {
  id: string;
  name: string;
  description?: string;
  category: string;
  logoUrl?: string;
  rating?: float32;
}

model MerchantDetails extends MerchantSummary {
  address?: MerchantAddress;
  website?: string;
  phone?: string;
  email?: string;
  operatingHours?: OperatingHours;
  capabilities: string[];
  createdAt: HyperfoldCheckout.Timestamp;
}

// ── Checkout Capabilities ───────────────────────────────

model MerchantCapabilities {
  merchantId: string;

  @doc("ISO-4217 currency codes the merchant accepts")
  currencies: HyperfoldCheckout.Currency[];

  @doc("ISO 3166-1 alpha-2 country codes the merchant ships/serves")
  countries: string[];

  @doc("Accepted payment methods (e.g. card, apple_pay, google_pay, bank_transfer)")
  paymentMethods: string[];

  @doc("Supported delivery/fulfilment methods")
  deliveryMethods: string[];

  @doc("Additional merchant features (e.g. gift_wrapping, subscriptions, loyalty_points)")
  features: string[];
}
