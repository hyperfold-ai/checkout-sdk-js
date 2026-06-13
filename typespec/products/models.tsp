import "@typespec/http";
import "../common.tsp";

using TypeSpec.Http;

namespace HyperfoldCheckout.Product;

model ProductVariant {
  id: string;
  name: string;
  price: HyperfoldCheckout.Money;
  sku?: string;
  in_stock: boolean;
  attributes?: HyperfoldCheckout.StringMap;
}

model ProductSummary {
  id: string;
  merchant_id: string;
  name: string;
  description?: string;
  price: HyperfoldCheckout.Money;
  category?: string;
  image_url?: string;
  in_stock: boolean;
}

model ProductDetails extends ProductSummary {
  sku?: string;
  brand?: string;
  attributes?: HyperfoldCheckout.StringMap;
  variants?: ProductVariant[];
  created_at: HyperfoldCheckout.Timestamp;
}

// ── Recommendations ─────────────────────────────────────

model ProductRecommendation {
  product: ProductSummary;

  @doc("Relevance score between 0.0 and 1.0")
  score?: float32;

  @doc("Human-readable reason (e.g. 'Frequently bought together')")
  reason?: string;
}
