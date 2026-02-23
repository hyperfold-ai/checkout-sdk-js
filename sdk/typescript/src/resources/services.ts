import type { paths } from "../schema.js";
import type { RequestOptions } from "../types.js";
import { Resource } from "../resource.js";

type SearchPath = paths["/v1/services"];
type ItemPath = paths["/v1/services/{serviceId}"];
type ExtractPath = paths["/v1/services/extract"];

export class Services extends Resource {
  async search(
    query?: SearchPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/services", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async get(serviceId: string, options?: RequestOptions) {
    return this._unwrap(
      this._client.GET("/v1/services/{serviceId}", {
        params: { path: { serviceId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  /**
   * Extract services from a natural-language prompt using an agentic flow.
   *
   * The prompt can be a fully-fledged description of desired services.
   * The server runs an agentic extraction pipeline within the given token budget.
   *
   * ```ts
   * const result = await client.services.extract({
   *   prompt: "I need a wedding hairstylist and makeup artist for June 15th",
   *   maxTokens: 65536,
   * });
   * ```
   */
  async extract(
    body: ExtractPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/services/extract", {
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}
