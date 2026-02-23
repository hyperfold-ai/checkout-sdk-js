import type { paths } from "../schema.js";
import type { HyperfoldCheckoutOptions, RequestOptions } from "../types.js";
import { type ApiClient, Resource } from "../resource.js";
import { CheckoutSession } from "../session.js";

type ListPath = paths["/v1/checkouts"];
type ItemPath = paths["/v1/checkouts/{checkoutId}"];
type ItemsPath = paths["/v1/checkouts/{checkoutId}/items"];
type ItemItemPath = paths["/v1/checkouts/{checkoutId}/items/{itemId}"];
type CustomerPath = paths["/v1/checkouts/{checkoutId}/customer"];
type DeliveryPath = paths["/v1/checkouts/{checkoutId}/delivery"];
type CompletePath = paths["/v1/checkouts/{checkoutId}/complete"];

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

export class Checkouts extends Resource {
  readonly items: CheckoutItems;

  constructor(client: ApiClient, defaults: HyperfoldCheckoutOptions) {
    super(client, defaults);
    this.items = new CheckoutItems(client, defaults);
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

  async setDelivery(
    checkoutId: string,
    body: DeliveryPath["put"]["requestBody"]["content"]["application/json"],
    options?: RequestOptions,
  ) {
    return this._unwrap(
      this._client.PUT("/v1/checkouts/{checkoutId}/delivery", {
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
}
