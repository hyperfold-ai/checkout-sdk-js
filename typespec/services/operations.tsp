import "@typespec/http";
import "@typespec/rest";
import "../common.tsp";
import "./models.tsp";

using TypeSpec.Http;
using TypeSpec.Rest;

namespace HyperfoldCheckout.Service;

@route("/v1/services")
interface Services {
  @get search(
    @query query?: string,
    @query merchantIds?: string,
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

  @route("{serviceId}")
  @get get(
    @path serviceId: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: ServiceDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}
