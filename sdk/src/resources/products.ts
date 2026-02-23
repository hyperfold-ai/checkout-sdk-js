import type { paths } from "../schema.js";
import type { RequestOptions } from "../types.js";
import { Resource } from "../resource.js";

type SearchPath = paths["/v1/products"];
type ItemPath = paths["/v1/products/{productId}"];
type ExtractPath = paths["/v1/products/extract"];
type RecommendationsPath = paths["/v1/products/recommendations"];

export class Products extends Resource {
  async search(
    query?: SearchPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/products", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async get(productId: string, options?: RequestOptions) {
    return this._unwrap(
      this._client.GET("/v1/products/{productId}", {
        params: { path: { productId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  /**
   * Extract products from a natural-language prompt using an agentic flow.
   *
   * The prompt can be a fully-fledged description of desired products.
   * The server runs an agentic extraction pipeline within the given token budget.
   *
   * ```ts
   * const result = await client.products.extract({
   *   prompt: "I need organic sourdough bread and free-range eggs for a family brunch",
   *   maxTokens: 65536,
   * });
   * ```
   */
  async extract(
    body: ExtractPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/products/extract", {
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  /**
   * Get product recommendations based on product IDs, merchant, or category.
   *
   * ```ts
   * const recs = await client.products.recommendations({
   *   productIds: "prod_001,prod_002",
   *   limit: 5,
   * });
   * ```
   */
  async recommendations(
    query?: RecommendationsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/products/recommendations", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}
