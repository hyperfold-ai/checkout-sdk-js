import type { paths } from "../schema.js";
import type { RequestOptions } from "../types.js";
import { Resource } from "../resource.js";

type SearchPath = paths["/v1/merchants"];
type ItemPath = paths["/v1/merchants/{merchantId}"];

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
}
