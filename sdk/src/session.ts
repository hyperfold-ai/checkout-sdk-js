import type { paths } from "./schema.js";
import type { RequestOptions } from "./types.js";
import type { Checkout } from "./resources/checkouts.js";

type SessionPath = paths["/v1/checkout/sessions/{session_id}"];
type ItemsPath = paths["/v1/checkout/sessions/{session_id}/items"];
type ItemPath = paths["/v1/checkout/sessions/{session_id}/items/{item_id}"];
type PlacePath = paths["/v1/checkout/sessions/{session_id}:place"];
type CancelPath = paths["/v1/checkout/sessions/{session_id}:cancel"];
type CustomerPath = paths["/v1/checkout/sessions/{session_id}/customer"];
type BillingPath = paths["/v1/checkout/sessions/{session_id}/billing"];
type FulfilmentPath = paths["/v1/checkout/sessions/{session_id}/fulfilment"];
type RecommendationsPath = paths["/v1/checkout/sessions/{session_id}/recommendations"];
type CollectionSlotsPath = paths["/v1/checkout/sessions/{session_id}/collection-slots"];

/**
 * Bound item operations on a checkout session.
 *
 * Each mutating method returns a new `CheckoutSession` with the updated
 * server response.
 */
export class CheckoutSessionItems {
  private readonly _sessionId: string;
  private readonly _checkout: Checkout;

  /** @internal */
  constructor(sessionId: string, checkout: Checkout) {
    this._sessionId = sessionId;
    this._checkout = checkout;
  }

  async add(
    body: ItemsPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.items.add(
      this._sessionId,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkout);
  }

  async set(
    body: ItemsPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.items.set(
      this._sessionId,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkout);
  }

  async update(
    itemId: string,
    body: ItemPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.items.update(
      this._sessionId,
      itemId,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkout);
  }

  async remove(
    itemId: string,
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.items.remove(
      this._sessionId,
      itemId,
      options,
    );
    return new CheckoutSession(result, this._checkout);
  }
}

/**
 * A fluent wrapper around a checkout session.
 *
 * Returned by `client.checkout.create()` and `client.checkout.get()`.
 * Provides bound methods so you don't need to pass `sessionId` repeatedly.
 *
 * ```ts
 * const session = await client.checkout.create({
 *   input: { type: "text", prompt: "Order my usual weekly groceries" },
 *   context: true,
 * });
 * const updated = await session.items.add({
 *   items: [{ name: "Coffee", quantity: 1, unit_price: { amount: 450, currency: "GBP" } }],
 * });
 * await updated.place({ wallet_id: "wal_7kx9m2" });
 * ```
 */
export class CheckoutSession {
  /** The raw API response body — same shape as the non-fluent API returns. */
  readonly data: SessionPath["get"]["responses"]["200"]["content"]["application/json"]["data"];

  /** Bound item operations for this session. */
  readonly items: CheckoutSessionItems;

  private readonly _checkout: Checkout;

  /** @internal */
  constructor(
    response: { data: SessionPath["get"]["responses"]["200"]["content"]["application/json"]["data"] },
    checkout: Checkout,
  ) {
    this.data = response.data;
    this._checkout = checkout;
    this.items = new CheckoutSessionItems(this.data.id, checkout);
  }

  /** The checkout session ID. */
  get id(): string {
    return this.data.id;
  }

  async update(
    body: SessionPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.update(this.data.id, body, options);
    return new CheckoutSession(result, this._checkout);
  }

  async setCustomer(
    body: CustomerPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.setCustomer(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkout);
  }

  async setBilling(
    body: BillingPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.setBilling(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkout);
  }

  async setFulfilment(
    body: FulfilmentPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.setFulfilment(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkout);
  }

  async place(
    body: PlacePath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.place(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._checkout);
  }

  async cancel(
    body?: NonNullable<CancelPath["post"]["requestBody"]>["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._checkout.cancel(this.data.id, body, options);
    return new CheckoutSession(result, this._checkout);
  }

  /** Re-fetch this session from the server. */
  async refresh(options?: RequestOptions): Promise<CheckoutSession> {
    return this._checkout.get(this.data.id, options);
  }

  /** Get recommended items for this checkout basket. */
  async recommendations(
    query?: RecommendationsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._checkout.recommendations(this.data.id, query, options);
  }

  /** List available collection time slots. */
  async collectionSlots(
    query?: CollectionSlotsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._checkout.collectionSlots(this.data.id, query, options);
  }
}
