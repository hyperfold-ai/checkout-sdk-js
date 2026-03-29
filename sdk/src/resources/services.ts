import type { paths } from "../schema.js";
import type { RequestOptions } from "../types.js";
import { Resource } from "../resource.js";

type SearchPath = paths["/v1/checkout/services"];
type ItemPath = paths["/v1/checkout/services/{service_id}"];
type ExtractPath = paths["/v1/checkout/services/extract"];

export class Services extends Resource {
  async search(
    query?: SearchPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkout/services", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async get(serviceId: string, options?: RequestOptions) {
    return this._unwrap(
      this._client.GET("/v1/checkout/services/{service_id}", {
        params: { path: { service_id: serviceId } },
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
      this._client.POST("/v1/checkout/services/extract", {
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}
