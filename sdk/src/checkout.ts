import createClient from "openapi-fetch";
import type { paths } from "./schema.js";
import type { HyperfoldCheckoutOptions } from "./types.js";
import { Merchants } from "./resources/merchants.js";
import { Products } from "./resources/products.js";
import { Services } from "./resources/services.js";
import { Sessions } from "./resources/sessions.js";

/**
 * The checkout namespace — all checkout features live under this object.
 *
 * ```ts
 * // Discovery
 * await hf.checkout.merchants.search({ query: "grocery" });
 * await hf.checkout.merchants.capabilities("merchant_123");
 * await hf.checkout.products.search({ query: "bread" });
 * await hf.checkout.products.extract({ prompt: "organic eggs and butter" });
 * await hf.checkout.services.search({ query: "haircut" });
 *
 * // Session lifecycle
 * const session = await hf.checkout.sessions.create({ input: { type: "text", prompt: "..." } });
 * await session.items.add({ items: [...] });
 * await session.place({ wallet_id: "wal_..." });
 * ```
 */
export class Checkout {
  readonly merchants: Merchants;
  readonly products: Products;
  readonly services: Services;
  readonly sessions: Sessions;

  /** @internal */
  constructor(client: ReturnType<typeof createClient<paths>>, defaults: HyperfoldCheckoutOptions) {
    this.merchants = new Merchants(client, defaults);
    this.products = new Products(client, defaults);
    this.services = new Services(client, defaults);
    this.sessions = new Sessions(client, defaults);
  }
}

export default class HyperfoldCheckout {
  private readonly _defaults: HyperfoldCheckoutOptions;

  readonly checkout: Checkout;

  constructor(options: HyperfoldCheckoutOptions = {}) {
    this._defaults = {
      baseUrl: "https://checkout.api.hyperfold.io",
      ...options,
    };

    const client = createClient<paths>({ baseUrl: this._defaults.baseUrl });

    this.checkout = new Checkout(client, this._defaults);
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
   * await client.withApiKey(userKey).checkout.products.search({ query: "shoes" });
   *
   * // Or pass the key per-request via RequestOptions:
   * await client.checkout.products.search({ query: "shoes" }, { apiKey: userKey });
   * ```
   */
  withApiKey(apiKey: string): this {
    this._defaults.apiKey = apiKey;
    return this;
  }
}
