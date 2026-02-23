import type { Client } from "openapi-fetch";
import type { paths } from "./schema.js";
import type { HyperfoldCheckoutOptions, RequestOptions } from "./types.js";
import { HyperfoldCheckoutError } from "./error.js";

export type ApiClient = Client<paths>;

export abstract class Resource {
  protected _client: ApiClient;
  protected _defaults: HyperfoldCheckoutOptions;

  constructor(client: ApiClient, defaults: HyperfoldCheckoutOptions) {
    this._client = client;
    this._defaults = defaults;
  }

  protected _auth(options?: RequestOptions): HeadersInit | undefined {
    const apiKey = options?.apiKey ?? this._defaults.apiKey;
    return apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined;
  }

  protected async _unwrap<T>(
    promise: Promise<{ data?: T; error?: unknown; response: Response }>,
  ): Promise<T> {
    const { data, error, response } = await promise;
    if (error !== undefined) {
      const msg =
        typeof error === "object" &&
        error !== null &&
        "message" in error
          ? String((error as Record<string, unknown>).message)
          : `Request failed with status ${response.status}`;
      throw new HyperfoldCheckoutError(msg, response.status, error);
    }
    return data as T;
  }
}
