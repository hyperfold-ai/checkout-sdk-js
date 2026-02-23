import "@typespec/http";
import "../common.tsp";

using TypeSpec.Http;

namespace HyperfoldCheckout.Product;

model ProductVariant {
  id: string;
  name: string;
  price: HyperfoldCheckout.BigDecimalString;
  currency: HyperfoldCheckout.Currency;
  sku?: string;
  inStock: boolean;
  attributes?: HyperfoldCheckout.StringMap;
}

model ProductSummary {
  id: string;
  merchantId: string;
  name: string;
  description?: string;
  price: HyperfoldCheckout.BigDecimalString;
  currency: HyperfoldCheckout.Currency;
  category?: string;
  imageUrl?: string;
  inStock: boolean;
}

model ProductDetails extends ProductSummary {
  sku?: string;
  brand?: string;
  attributes?: HyperfoldCheckout.StringMap;
  variants?: ProductVariant[];
  createdAt: HyperfoldCheckout.Timestamp;
}

// ── Recommendations ─────────────────────────────────────

model ProductRecommendation {
  product: ProductSummary;

  @doc("Relevance score between 0.0 and 1.0")
  score?: float32;

  @doc("Human-readable reason (e.g. 'Frequently bought together')")
  reason?: string;
}
