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
