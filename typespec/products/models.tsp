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
