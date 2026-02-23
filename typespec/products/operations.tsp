import "@typespec/http";
import "@typespec/rest";
import "../common.tsp";
import "./models.tsp";

using TypeSpec.Http;
using TypeSpec.Rest;

namespace HyperfoldCheckout.Product;

@route("/v1/products")
interface Products {
  @get search(
    @query query?: string,
    @query merchantIds?: string,
    @query category?: string,
    @query minPrice?: string,
    @query maxPrice?: string,
    @query page?: int32,
    @query size?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ProductSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.InternalError;

  @route("{productId}")
  @get get(
    @path productId: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ProductDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}

@route("/v1/products/extract")
interface ProductExtraction {
  @doc("Extract products from a natural-language prompt using an agentic flow")
  @post extract(
    @body body: {
      @doc("Natural-language prompt describing desired products")
      prompt: string;

      @doc("Maximum token budget for the agentic extraction (default: 65536)")
      maxTokens?: int32;

      merchantIds?: string;
      category?: string;
      minPrice?: string;
      maxPrice?: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ProductSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;
}

@route("/v1/products/recommendations")
interface ProductRecommendations {
  @doc("Get product recommendations based on product IDs, merchant, or category")
  @get list(
    @doc("Comma-separated product IDs to base recommendations on")
    @query productIds?: string,
    @query merchantId?: string,
    @query category?: string,
    @query limit?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ProductRecommendation[];
    };
  } | HyperfoldCheckout.InternalError;
}
