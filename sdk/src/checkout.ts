import createClient from "openapi-fetch";
import type { paths } from "./schema.js";
import type { HyperfoldCheckoutOptions } from "./types.js";
import { Merchants } from "./resources/merchants.js";
import { Products } from "./resources/products.js";
import { Services } from "./resources/services.js";
import { Checkouts } from "./resources/checkouts.js";

export default class HyperfoldCheckout {
  private readonly _defaults: HyperfoldCheckoutOptions;

  readonly merchants: Merchants;
  readonly products: Products;
  readonly services: Services;
  readonly checkouts: Checkouts;

  constructor(options: HyperfoldCheckoutOptions = {}) {
    this._defaults = {
      baseUrl: "https://checkout.api.hyperfold.io",
      ...options,
    };

    const client = createClient<paths>({ baseUrl: this._defaults.baseUrl });

    this.merchants = new Merchants(client, this._defaults);
    this.products = new Products(client, this._defaults);
    this.services = new Services(client, this._defaults);
    this.checkouts = new Checkouts(client, this._defaults);
  }

  /** Current default API key. */
  get apiKey(): string | undefined {
    return this._defaults.apiKey;
  }

  set apiKey(value: string | undefined) {
    this._defaults.apiKey = value;
  }

  /**
   * Set the default API key and return this client for method chaining.
   *
   * All resources share the same defaults object, so this is a single
   * property write — zero allocations, zero instance creation.
   * The key is read synchronously by `_auth()` before any await,
   * so headers are committed to the Request before the event loop yields.
   *
   * ```ts
   * const client = new HyperfoldCheckout();
   *
   * // Chain in a single expression — safe for concurrent handlers:
   * await client.withApiKey(userKey).products.search({ query: "shoes" });
   *
   * // Or pass the key per-request via RequestOptions:
   * await client.products.search({ query: "shoes" }, { apiKey: userKey });
   * ```
   */
  withApiKey(apiKey: string): this {
    this._defaults.apiKey = apiKey;
    return this;
  }
}
