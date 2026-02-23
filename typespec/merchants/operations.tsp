import "@typespec/http";
import "@typespec/rest";
import "../common.tsp";
import "./models.tsp";

using TypeSpec.Http;
using TypeSpec.Rest;

namespace HyperfoldCheckout.Merchant;

@route("/v1/merchants")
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

  @route("{merchantId}")
  @get get(
    @path merchantId: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: MerchantDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}
