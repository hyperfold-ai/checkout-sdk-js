import "@typespec/http";
import "@typespec/rest";
import "../common.tsp";
import "./models.tsp";

using TypeSpec.Http;
using TypeSpec.Rest;

namespace HyperfoldCheckout.Product;

@route("/v1/checkout/products")
interface Products {
  @get search(
    @query query?: string,
    @query merchant_ids?: string,
    @query category?: string,
    @query min_price?: string,
    @query max_price?: string,
    @query page?: int32,
    @query size?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ProductSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.InternalError;

  @route("{product_id}")
  @get get(
    @path product_id: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ProductDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/products/extract")
interface ProductExtraction {
  @doc("Extract products from a natural-language prompt using an agentic flow")
  @post extract(
    @body body: {
      @doc("Natural-language prompt describing desired products")
      prompt: string;

      @doc("Maximum token budget for the agentic extraction (default: 65536)")
      max_tokens?: int32;

      merchant_ids?: string;
      category?: string;
      min_price?: string;
      max_price?: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ProductSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/products/recommendations")
interface ProductRecommendations {
  @doc("Get product recommendations based on product IDs, merchant, or category")
  @get list(
    @doc("Comma-separated product IDs to base recommendations on")
    @query product_ids?: string,
    @query merchant_id?: string,
    @query category?: string,
    @query limit?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ProductRecommendation[];
    };
  } | HyperfoldCheckout.InternalError;
}
