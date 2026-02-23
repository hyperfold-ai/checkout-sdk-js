import type { paths } from "../schema.js";
import type { RequestOptions } from "../types.js";
import { Resource } from "../resource.js";

type SearchPath = paths["/v1/merchants"];
type ItemPath = paths["/v1/merchants/{merchantId}"];
type ExtractPath = paths["/v1/merchants/extract"];
type CapabilitiesPath = paths["/v1/merchants/{merchantId}/capabilities"];

export class Merchants extends Resource {
  async search(
    query?: SearchPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/merchants", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async get(merchantId: string, options?: RequestOptions) {
    return this._unwrap(
      this._client.GET("/v1/merchants/{merchantId}", {
        params: { path: { merchantId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  /**
   * Extract merchants from a natural-language prompt using an agentic flow.
   *
   * The prompt can be a fully-fledged description of desired merchants.
   * The server runs an agentic extraction pipeline within the given token budget.
   *
   * ```ts
   * const result = await client.merchants.extract({
   *   prompt: "Find me local grocery shops and organic food stores near Camden",
   *   maxTokens: 65536,
   * });
   * ```
   */
  async extract(
    body: ExtractPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/merchants/extract", {
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  /**
   * Discover a merchant's checkout capabilities — supported currencies,
   * countries, payment methods, delivery options, and features.
   *
   * ```ts
   * const caps = await client.merchants.capabilities("merchant_123");
   * console.log(caps.data.currencies); // ["GBP", "EUR", "USD"]
   * ```
   */
  async capabilities(merchantId: string, options?: RequestOptions) {
    return this._unwrap(
      this._client.GET("/v1/merchants/{merchantId}/capabilities", {
        params: { path: { merchantId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}
