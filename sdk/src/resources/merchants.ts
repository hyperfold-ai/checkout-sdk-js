import type { paths } from "../schema.js";
import type { RequestOptions } from "../types.js";
import { Resource } from "../resource.js";

type SearchPath = paths["/v1/checkout/merchants"];
type ItemPath = paths["/v1/checkout/merchants/{merchant_id}"];
type ExtractPath = paths["/v1/checkout/merchants/extract"];
type CapabilitiesPath = paths["/v1/checkout/merchants/{merchant_id}/capabilities"];

export class Merchants extends Resource {
  async search(
    query?: SearchPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkout/merchants", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async get(merchantId: string, options?: RequestOptions) {
    return this._unwrap(
      this._client.GET("/v1/checkout/merchants/{merchant_id}", {
        params: { path: { merchant_id: merchantId } },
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
      this._client.POST("/v1/checkout/merchants/extract", {
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async capabilities(merchantId: string, options?: RequestOptions) {
    return this._unwrap(
      this._client.GET("/v1/checkout/merchants/{merchant_id}/capabilities", {
        params: { path: { merchant_id: merchantId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}
