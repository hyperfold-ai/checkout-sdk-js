import type { paths } from "../schema.js";
import type { RequestOptions } from "../types.js";
import { Resource } from "../resource.js";

type SearchPath = paths["/v1/services"];
type ItemPath = paths["/v1/services/{serviceId}"];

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
}
