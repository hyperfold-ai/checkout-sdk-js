import "@typespec/http";
import "@typespec/rest";
import "../common.tsp";
import "./models.tsp";

using TypeSpec.Http;
using TypeSpec.Rest;

namespace HyperfoldCheckout.Merchant;

@route("/v1/checkout/merchants")
interface Merchants {
  @get search(
    @query query?: string,
    @query category?: string,
    @query page?: int32,
    @query size?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: MerchantSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.InternalError;

  @route("{merchant_id}")
  @get get(
    @path merchant_id: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: MerchantDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/merchants/extract")
interface MerchantExtraction {
  @doc("Extract merchants from a natural-language prompt using an agentic flow")
  @post extract(
    @body body: {
      @doc("Natural-language prompt describing desired merchants")
      prompt: string;

      @doc("Maximum token budget for the agentic extraction (default: 65536)")
      max_tokens?: int32;

      category?: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: MerchantSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/merchants/{merchant_id}/capabilities")
interface MerchantCheckoutCapabilities {
  @doc("Discover supported currencies, countries, payment methods, and delivery options for a merchant")
  @get get(
    @path merchant_id: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: MerchantCapabilities;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}
