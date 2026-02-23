import type { paths } from "../schema.js";
import type { HyperfoldCheckoutOptions, RequestOptions } from "../types.js";
import { type ApiClient, Resource } from "../resource.js";
import { CheckoutSession } from "../session.js";

type ListPath = paths["/v1/checkouts"];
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

export class CheckoutItems extends Resource {
  async add(
    checkoutId: string,
    body: ItemsPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/checkouts/{checkoutId}/items", {
        params: { path: { checkoutId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async addBatch(
    checkoutId: string,
    body: ItemsBatchPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/checkouts/{checkoutId}/items/batch", {
        params: { path: { checkoutId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async set(
    checkoutId: string,
    body: ItemsPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PUT("/v1/checkouts/{checkoutId}/items", {
        params: { path: { checkoutId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async removeBatch(
    checkoutId: string,
    body: ItemsRemovePath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/checkouts/{checkoutId}/items/remove", {
        params: { path: { checkoutId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async update(
    checkoutId: string,
    itemId: string,
    body: ItemItemPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PATCH("/v1/checkouts/{checkoutId}/items/{itemId}", {
        params: { path: { checkoutId, itemId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async remove(
    checkoutId: string,
    itemId: string,
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.DELETE("/v1/checkouts/{checkoutId}/items/{itemId}", {
        params: { path: { checkoutId, itemId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}

export class CheckoutBilling extends Resource {
  async set(
    checkoutId: string,
    body: BillingPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PUT("/v1/checkouts/{checkoutId}/billing", {
        params: { path: { checkoutId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}

export class CheckoutFulfilment extends Resource {
  async set(
    checkoutId: string,
    body: FulfilmentPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PUT("/v1/checkouts/{checkoutId}/fulfilment", {
        params: { path: { checkoutId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}

export class Checkouts extends Resource {
  readonly items: CheckoutItems;
  readonly billing: CheckoutBilling;
  readonly fulfilment: CheckoutFulfilment;

  constructor(client: ApiClient, defaults: HyperfoldCheckoutOptions) {
    super(client, defaults);
    this.items = new CheckoutItems(client, defaults);
    this.billing = new CheckoutBilling(client, defaults);
    this.fulfilment = new CheckoutFulfilment(client, defaults);
  }

  async list(
    query?: ListPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkouts", {
        params: { query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async create(
    body: ListPath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._unwrap(
      this._client.POST("/v1/checkouts", {
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
    return new CheckoutSession(result, this);
  }

  async get(
    checkoutId: string,
    options?: RequestOptions,
  ): Promise<CheckoutSession> {
    const result = await this._unwrap(
      this._client.GET("/v1/checkouts/{checkoutId}", {
        params: { path: { checkoutId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
    return new CheckoutSession(result, this);
  }

  async update(
    checkoutId: string,
    body: ItemPath["patch"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PATCH("/v1/checkouts/{checkoutId}", {
        params: { path: { checkoutId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async cancel(checkoutId: string, options?: RequestOptions): Promise<void> {
    await this._unwrap(
      this._client.DELETE("/v1/checkouts/{checkoutId}", {
        params: { path: { checkoutId } },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async setCustomer(
    checkoutId: string,
    body: CustomerPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PUT("/v1/checkouts/{checkoutId}/customer", {
        params: { path: { checkoutId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async complete(
    checkoutId: string,
    body: CompletePath["post"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.POST("/v1/checkouts/{checkoutId}/complete", {
        params: { path: { checkoutId } },
        body,
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async recommendations(
    checkoutId: string,
    query?: RecommendationsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkouts/{checkoutId}/recommendations", {
        params: { path: { checkoutId }, query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }

  async collectionSlots(
    checkoutId: string,
    query?: CollectionSlotsPath["get"]["parameters"]["query"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.GET("/v1/checkouts/{checkoutId}/collection-slots", {
        params: { path: { checkoutId }, query },
        headers: this._auth(options),
        signal: options?.signal,
      }),
    );
  }
}
