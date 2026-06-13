import type { paths } from "./schema.js";
import type { RequestOptions } from "./types.js";
import type { Sessions } from "./resources/sessions.js";

type SessionPath = paths["/v1/checkout/sessions/{session_id}"];
type ItemsPath = paths["/v1/checkout/sessions/{session_id}/items"];
type ItemPath = paths["/v1/checkout/sessions/{session_id}/items/{item_id}"];
type PlacePath = paths["/v1/checkout/sessions/{session_id}:place"];
type CancelPath = paths["/v1/checkout/sessions/{session_id}:cancel"];
type CustomerPath = paths["/v1/checkout/sessions/{session_id}/customer"];
type BillingPath = paths["/v1/checkout/sessions/{session_id}/billing"];
type FulfilmentPath = paths["/v1/checkout/sessions/{session_id}/fulfilment"];
type FulfilmentSlotsPath = paths["/v1/checkout/sessions/{session_id}/fulfilment/slots"];
type RecommendationsPath = paths["/v1/checkout/sessions/{session_id}/recommendations"];

/**
 * Bound item operations on a checkout session.
 *
 * Each mutating method returns a new `CheckoutSession` with the updated
 * server response.
 */
export class CheckoutSessionItems {
  private readonly _sessionId: string;
  private readonly _sessions: Sessions;

  /** @internal */
  constructor(sessionId: string, sessions: Sessions) {
    this._sessionId = sessionId;
    this._sessions = sessions;
  }

  async add(
    body: ItemsPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.items.add(
      this._sessionId,
      body,
      options,
    );
    return new CheckoutSession(result, this._sessions);
  }

  async set(
    body: ItemsPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.items.set(
      this._sessionId,
      body,
      options,
    );
    return new CheckoutSession(result, this._sessions);
  }

  async update(
    itemId: string,
    body: ItemPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.items.update(
      this._sessionId,
      itemId,
      body,
      options,
    );
    return new CheckoutSession(result, this._sessions);
  }

  async remove(
    itemId: string,
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.items.remove(
      this._sessionId,
      itemId,
      options,
    );
    return new CheckoutSession(result, this._sessions);
  }
}

/**
 * Bound fulfilment operations on a checkout session.
 */
export class CheckoutSessionFulfilment {
  private readonly _sessionId: string;
  private readonly _sessions: Sessions;

  /** @internal */
  constructor(sessionId: string, sessions: Sessions) {
    this._sessionId = sessionId;
    this._sessions = sessions;
  }

  /** Set fulfilment details on this session. */
  async set(
    body: FulfilmentPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.fulfilment.set(
      this._sessionId,
      body,
      options,
    );
    return new CheckoutSession(result, this._sessions);
  }

  /** List available fulfilment methods for this session. */
  async methods(options?: RequestOptions) {
    return this._sessions.fulfilment.methods(this._sessionId, options);
  }

  /** List available time slots for a fulfilment method. */
  async slots(
    query: FulfilmentSlotsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._sessions.fulfilment.slots(this._sessionId, query, options);
  }
}

/**
 * A fluent wrapper around a checkout session.
 *
 * Returned by `client.checkout.sessions.create()` and `client.checkout.sessions.get()`.
 * Provides bound methods so you don't need to pass `sessionId` repeatedly.
 *
 * ```ts
 * const session = await client.checkout.sessions.create({
 *   input: { type: "text", prompt: "Order my usual weekly groceries" },
 *   context: true,
 * });
 * const updated = await session.items.add({
 *   items: [{ name: "Coffee", quantity: 1, unit_price: { amount: 450, currency: "GBP" } }],
 * });
 * const methods = await updated.fulfilment.methods();
 * const slots = await updated.fulfilment.slots({ type: "delivery", date: "2025-06-15" });
 * await updated.fulfilment.set({ type: "delivery", slot_id: slots.data[0].id });
 * await updated.place({ wallet_id: "wal_7kx9m2" });
 * ```
 */
export class CheckoutSession {
  /** The raw API response body — same shape as the non-fluent API returns. */
  readonly data: SessionPath["get"]["responses"]["200"]["content"]["application/json"]["data"];

  /** Bound item operations for this session. */
  readonly items: CheckoutSessionItems;

  /** Bound fulfilment operations for this session. */
  readonly fulfilment: CheckoutSessionFulfilment;

  private readonly _sessions: Sessions;

  /** @internal */
  constructor(
    response: { data: SessionPath["get"]["responses"]["200"]["content"]["application/json"]["data"] },
    sessions: Sessions,
  ) {
    this.data = response.data;
    this._sessions = sessions;
    this.items = new CheckoutSessionItems(this.data.id, sessions);
    this.fulfilment = new CheckoutSessionFulfilment(this.data.id, sessions);
  }

  /** The checkout session ID. */
  get id(): string {
    return this.data.id;
  }

  async update(
    body: SessionPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.update(this.data.id, body, options);
    return new CheckoutSession(result, this._sessions);
  }

  async setCustomer(
    body: CustomerPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.setCustomer(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._sessions);
  }

  async setBilling(
    body: BillingPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.setBilling(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._sessions);
  }

  async place(
    body: PlacePath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.place(
      this.data.id,
      body,
      options,
    );
    return new CheckoutSession(result, this._sessions);
  }

  async cancel(
    body?: NonNullable<CancelPath["post"]["requestBody"]>["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._sessions.cancel(this.data.id, body, options);
    return new CheckoutSession(result, this._sessions);
  }

  /** Re-fetch this session from the server. */
  async refresh(options?: RequestOptions): Promise<CheckoutSession> {
    return this._sessions.get(this.data.id, options);
  }

  /** Get recommended items for this checkout basket. */
  async recommendations(
    query?: RecommendationsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._sessions.recommendations(this.data.id, query, options);
  }
}
