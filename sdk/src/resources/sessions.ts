import type { paths } from "../schema.js";
import type { HyperfoldCheckoutOptions, RequestOptions } from "../types.js";
import { type ApiClient, Resource } from "../resource.js";
import { CheckoutSession } from "../session.js";

type SessionsPath = paths["/v1/checkout/sessions"];
type SessionPath = paths["/v1/checkout/sessions/{session_id}"];
type ItemsPath = paths["/v1/checkout/sessions/{session_id}/items"];
type ItemPath = paths["/v1/checkout/sessions/{session_id}/items/{item_id}"];
type PlacePath = paths["/v1/checkout/sessions/{session_id}:place"];
type CancelPath = paths["/v1/checkout/sessions/{session_id}:cancel"];
type CustomerPath = paths["/v1/checkout/sessions/{session_id}/customer"];
type BillingPath = paths["/v1/checkout/sessions/{session_id}/billing"];
type FulfilmentPath = paths["/v1/checkout/sessions/{session_id}/fulfilment"];
type FulfilmentMethodsPath = paths["/v1/checkout/sessions/{session_id}/fulfilment/methods"];
type FulfilmentSlotsPath = paths["/v1/checkout/sessions/{session_id}/fulfilment/slots"];
type RecommendationsPath = paths["/v1/checkout/sessions/{session_id}/recommendations"];

export class SessionItems extends Resource {
  async list(
    sessionId: string,
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkout/sessions/{session_id}/items", {
        params: { path: { session_id: sessionId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async add(
    sessionId: string,
    body: ItemsPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/checkout/sessions/{session_id}/items", {
        params: { path: { session_id: sessionId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async set(
    sessionId: string,
    body: ItemsPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PUT("/v1/checkout/sessions/{session_id}/items", {
        params: { path: { session_id: sessionId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async update(
    sessionId: string,
    itemId: string,
    body: ItemPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PATCH("/v1/checkout/sessions/{session_id}/items/{item_id}", {
        params: { path: { session_id: sessionId, item_id: itemId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async remove(
    sessionId: string,
    itemId: string,
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.DELETE("/v1/checkout/sessions/{session_id}/items/{item_id}", {
        params: { path: { session_id: sessionId, item_id: itemId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}

export class SessionFulfilment extends Resource {
  async set(
    sessionId: string,
    body: FulfilmentPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PUT("/v1/checkout/sessions/{session_id}/fulfilment", {
        params: { path: { session_id: sessionId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async methods(
    sessionId: string,
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkout/sessions/{session_id}/fulfilment/methods", {
        params: { path: { session_id: sessionId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async slots(
    sessionId: string,
    query: FulfilmentSlotsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkout/sessions/{session_id}/fulfilment/slots", {
        params: { path: { session_id: sessionId }, query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}

export class Sessions extends Resource {
  readonly items: SessionItems;
  readonly fulfilment: SessionFulfilment;

  constructor(client: ApiClient, defaults: HyperfoldCheckoutOptions) {
    super(client, defaults);
    this.items = new SessionItems(client, defaults);
    this.fulfilment = new SessionFulfilment(client, defaults);
  }

  async list(
    query?: SessionsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkout/sessions", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async create(
    body: SessionsPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._unwrap(
      this._client.POST("/v1/checkout/sessions", {
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
    return new CheckoutSession(result, this);
  }

  async get(
    sessionId: string,
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._unwrap(
      this._client.GET("/v1/checkout/sessions/{session_id}", {
        params: { path: { session_id: sessionId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
    return new CheckoutSession(result, this);
  }

  async update(
    sessionId: string,
    body: SessionPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PATCH("/v1/checkout/sessions/{session_id}", {
        params: { path: { session_id: sessionId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async cancel(
    sessionId: string,
    body?: NonNullable<CancelPath["post"]["requestBody"]>["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/checkout/sessions/{session_id}:cancel", {
        params: { path: { session_id: sessionId } },
        body: body ?? {},
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async setCustomer(
    sessionId: string,
    body: CustomerPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PUT("/v1/checkout/sessions/{session_id}/customer", {
        params: { path: { session_id: sessionId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async setBilling(
    sessionId: string,
    body: BillingPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PUT("/v1/checkout/sessions/{session_id}/billing", {
        params: { path: { session_id: sessionId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async place(
    sessionId: string,
    body: PlacePath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/checkout/sessions/{session_id}:place", {
        params: { path: { session_id: sessionId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async recommendations(
    sessionId: string,
    query?: RecommendationsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkout/sessions/{session_id}/recommendations", {
        params: { path: { session_id: sessionId }, query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}
