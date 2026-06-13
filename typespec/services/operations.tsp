import "@typespec/http";
import "@typespec/rest";
import "../common.tsp";
import "./models.tsp";

using TypeSpec.Http;
using TypeSpec.Rest;

namespace HyperfoldCheckout.Service;

@route("/v1/checkout/services")
interface Services {
  @get search(
    @query query?: string,
    @query merchant_ids?: string,
    @query category?: string,
    @query page?: int32,
    @query size?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ServiceSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.InternalError;

  @route("{service_id}")
  @get get(
    @path service_id: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ServiceDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/services/extract")
interface ServiceExtraction {
  @doc("Extract services from a natural-language prompt using an agentic flow")
  @post extract(
    @body body: {
      @doc("Natural-language prompt describing desired services")
      prompt: string;

      @doc("Maximum token budget for the agentic extraction (default: 65536)")
      max_tokens?: int32;

      merchant_ids?: string;
      category?: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ServiceSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;
}
