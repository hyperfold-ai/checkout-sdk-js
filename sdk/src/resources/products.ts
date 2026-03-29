import type { paths } from "../schema.js";
import type { RequestOptions } from "../types.js";
import { Resource } from "../resource.js";

type SearchPath = paths["/v1/checkout/products"];
type ItemPath = paths["/v1/checkout/products/{product_id}"];
type ExtractPath = paths["/v1/checkout/products/extract"];
type RecommendationsPath = paths["/v1/checkout/products/recommendations"];

export class Products extends Resource {
  async search(
    query?: SearchPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkout/products", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async get(productId: string, options?: RequestOptions) {
    return this._unwrap(
      this._client.GET("/v1/checkout/products/{product_id}", {
        params: { path: { product_id: productId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async extract(
    body: ExtractPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/checkout/products/extract", {
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async recommendations(
    query?: RecommendationsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkout/products/recommendations", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}
