import type { paths } from "../schema.js";
import type { RequestOptions } from "../types.js";
import { Resource } from "../resource.js";

type SearchPath = paths["/v1/products"];
type ItemPath = paths["/v1/products/{productId}"];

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
}
