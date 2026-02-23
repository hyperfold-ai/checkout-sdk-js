import type { paths } from "./schema.js";
import type { RequestOptions } from "./types.js";
import type { Checkouts } from "./resources/checkouts.js";

type ItemPath = paths["/v1/checkouts/{checkoutId}"];
type ItemsPath = paths["/v1/checkouts/{checkoutId}/items"];
type ItemsBatchPath = paths["/v1/checkouts/{checkoutId}/items/batch"];
type ItemsRemovePath = paths["/v1/checkouts/{checkoutId}/items/remove"];
type ItemItemPath = paths["/v1/checkouts/{checkoutId}/items/{itemId}"];
type CustomerPath = paths["/v1/checkouts/{checkoutId}/customer"];
type BillingPath = paths["/v1/checkouts/{checkoutId}/billing"];
type FulfilmentPath = paths["/v1/checkouts/{checkoutId}/fulfilment"];
type CompletePath = paths["/v1/checkouts/{checkoutId}/complete"];
type RecommendationsPath = paths["/v1/checkouts/{checkoutId}/recommendations"];
type CollectionSlotsPath = paths["/v1/checkouts/{checkoutId}/collection-slots"];

/**
 * Bound item operations on a checkout session.
 *
 * Each mutating method returns a new `CheckoutSession` with the updated
 * server response.
 */
export class CheckoutSessionItems {
  private readonly _checkoutId: string;
  private readonly _checkouts: Checkouts;

  /** @internal */
  constructor(checkoutId: string, checkouts: Checkouts) {
    this._checkoutId = checkoutId;
    this._checkouts = checkouts;
  }

  async add(
    body: ItemsPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.items.add(
      this._checkoutId,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }

  async addBatch(
    body: ItemsBatchPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.items.addBatch(
      this._checkoutId,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }

  async set(
    body: ItemsPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.items.set(
      this._checkoutId,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }

  async update(
    itemId: string,
    body: ItemItemPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.items.update(
      this._checkoutId,
      itemId,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }

  async remove(
    itemId: string,
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.items.remove(
      this._checkoutId,
      itemId,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }

  async removeBatch(
    body: ItemsRemovePath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.items.removeBatch(
      this._checkoutId,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }
}

/**
 * A fluent wrapper around a checkout session.
 *
 * Returned by `client.checkouts.create()` and `client.checkouts.get()`.
 * Provides bound methods so you don't need to pass `checkoutId` repeatedly.
 *
 * ```ts
 * const session = await client.checkouts.create({ merchantId: "m_1" });
 * const updated = await session.items.add({ name: "Coffee", quantity: 1, unitPrice: "4.50" });
 * await updated.setCustomer({ email: "alice@example.com" });
 * await updated.complete({ agenticPaymentToken: "apt_live_xxxx" });
 * ```
 *
 * The existing explicit-ID API still works:
 * ```ts
 * await client.checkouts.setCustomer(checkoutId, { email: "alice@example.com" });
 * ```
 */
export class CheckoutSession {
  /** The raw API response body — same shape as the non-fluent API returns. */
  readonly data: ItemPath["get"]["responses"]["200"]["content"]["application/json"]["data"];

  /** Bound item operations for this session. */
  readonly items: CheckoutSessionItems;

  private readonly _checkouts: Checkouts;

  /** @internal */
  constructor(
    response: { data: ItemPath["get"]["responses"]["200"]["content"]["application/json"]["data"] },
    checkouts: Checkouts,
  ) {
    this.data = response.data;
    this._checkouts = checkouts;
    this.items = new CheckoutSessionItems(this.data.id, checkouts);
  }

  /** The checkout session ID. */
  get id(): string {
    return this.data.id;
  }

  async update(
    body: ItemPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.update(this.data.id, body, options);
    return new CheckoutSession(result, this._checkouts);
  }

  async setCustomer(
    body: CustomerPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.setCustomer(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }

  async setBilling(
    body: BillingPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.billing.set(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }

  async setFulfilment(
    body: FulfilmentPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.fulfilment.set(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }

  async complete(
    body: CompletePath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkouts.complete(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkouts);
  }

  async cancel(options?: RequestOptions): Promise<void> {
    await this._checkouts.cancel(this.data.id, options);
  }

  /** Re-fetch this session from the server. */
  async refresh(options?: RequestOptions): Promise<CheckoutSession> {
    return this._checkouts.get(this.data.id, options);
  }

  /** Get recommended items for this checkout basket. */
  async recommendations(
    query?: RecommendationsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._checkouts.recommendations(this.data.id, query, options);
  }

  /** List available collection time slots. */
  async collectionSlots(
    query?: CollectionSlotsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._checkouts.collectionSlots(this.data.id, query, options);
  }
}
