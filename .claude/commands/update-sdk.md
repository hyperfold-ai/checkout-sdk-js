# Update Idiomatic SDK

Regenerate the idiomatic TypeScript SDK wrapper at `sdk/typescript/src/` to match the current OpenAPI schema.

## Context

The Hyperfold Checkout SDK provides an idiomatic class-based interface (like OpenAI and Anthropic SDKs) on top of `openapi-fetch`. When the TypeSpec models change and a new `schema.d.ts` is generated, this skill updates the resource wrappers to match.

Authentication is API key only, sent as `Authorization: Bearer <apiKey>`. No tenant or user headers — identity is resolved server-side from the API key.

## What the SDK looks like

```typescript
import HyperfoldCheckout from "@hyperfold-ai/checkout-sdk";

// API key at construction
const client = new HyperfoldCheckout({
  apiKey: "hf_checkout_live_xxxx",
});

// Search merchants (filter-based GET)
const merchants = await client.merchants.search({ query: "grocery shop" });

// Agentic prompt extraction (POST)
const extracted = await client.products.extract({
  prompt: "I need organic bread, eggs, and butter for a family brunch",
  maxTokens: 65536,
});

// Create checkout — returns a fluent CheckoutSession
const session = await client.checkouts.create({
  merchantId: "merchant_123",
  currency: "GBP",
  items: [{ productId: "prod_001", name: "Coffee", quantity: 1, unitPrice: "12.99" }],
});

// Fluent API — each call returns a new CheckoutSession
const updated = await session.items.add({ name: "Eggs", quantity: 1, unitPrice: "3.99" });
await updated.setCustomer({ email: "alice@example.com" });
await updated.complete({ agenticPaymentToken: "apt_live_xxxx" });

// Explicit-ID API still works
await client.checkouts.setCustomer(session.id, { email: "alice@example.com" });
await client.checkouts.complete(session.id, { agenticPaymentToken: "apt_live_xxxx" });

// Per-request API key override
const data = await client.products.search({ query: "shoes" }, {
  apiKey: "different-api-key",
});

// Zero-allocation key switch
const shared = new HyperfoldCheckout();
await shared.withApiKey(userApiKey).products.search({ query: "shoes" });
```

## Architecture

### Stable files (do NOT modify)

- `src/types.ts` — `HyperfoldCheckoutOptions` and `RequestOptions` interfaces
- `src/error.ts` — `HyperfoldCheckoutError` class
- `src/resource.ts` — `Resource` base class with `_auth()`, `_unwrap()` helpers
- `src/client.ts` — Low-level `createCheckoutClient()` for raw openapi-fetch access
- `src/session.ts` — `CheckoutSession` and `CheckoutSessionItems` fluent wrappers

### Files to update

- `src/resources/*.ts` — One file per domain (merchants, products, services, checkouts)
- `src/checkout.ts` — Main `HyperfoldCheckout` class that wires resource instances. **Preserve the `apiKey` getter/setter and `withApiKey()` method** — all resources share the same `_defaults` reference, so `withApiKey()` is a zero-allocation property write that returns `this` for chaining.
- `src/index.ts` — Re-exports

## How to update

1. **Read `src/schema.d.ts`** to get the current `paths` interface — this is the source of truth
2. **For each API path**, determine:
   - The HTTP method (GET, POST, PUT, PATCH, DELETE)
   - Whether it has `requestBody` (check for `requestBody?: never` vs defined requestBody)
   - Query parameters (from `parameters.query`)
   - Path parameters (from `parameters.path`)
3. **Map each path to a resource class** based on the URL prefix
4. **Generate/update the resource methods** following the patterns below

## Method patterns

### GET with query params (read operation)

```typescript
async search(
  query?: paths["/v1/products"]["get"]["parameters"]["query"],
  options?: RequestOptions,
) {
  return this._unwrap(
    this._client.GET("/v1/products", {
      params: { query },
      headers: this._auth(options),
      signal: options?.signal,
    }),
  );
}
```

### POST with body (write operation)

```typescript
async create(
  body: paths["/v1/checkouts"]["post"]["requestBody"]["content"]["application/json"],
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
```

### Agentic extract (POST with prompt body)

```typescript
async extract(
  body: paths["/v1/products/extract"]["post"]["requestBody"]["content"]["application/json"],
  options?: RequestOptions,
) {
  return this._unwrap(
    this._client.POST("/v1/products/extract", {
      body,
      headers: this._auth(options),
      signal: options?.signal,
    }),
  );
}
```

### DELETE (void return)

```typescript
async cancel(
  checkoutId: string,
  options?: RequestOptions,
): Promise<void> {
  await this._unwrap(
    this._client.DELETE("/v1/checkouts/{checkoutId}", {
      params: { path: { checkoutId } },
      headers: this._auth(options),
      signal: options?.signal,
    }),
  );
}
```

## Type extraction

- Body types: `paths[PATH][METHOD]["requestBody"]["content"]["application/json"]`
- Query types: `paths[PATH][METHOD]["parameters"]["query"]`
- Return types are inferred automatically from the `_unwrap()` call

## CheckoutSession (fluent wrapper)

`Checkouts.create()` and `Checkouts.get()` return a `CheckoutSession` instead of the raw response. The `CheckoutSession` has:
- `.data` — the checkout session details (same shape as raw API response `.data`)
- `.id` — shorthand for `.data.id`
- `.items` — `CheckoutSessionItems` with bound `.add()`, `.update()`, `.remove()`
- `.setCustomer()`, `.setDelivery()`, `.update()`, `.complete()`, `.cancel()`, `.refresh()`

Each mutating method returns a new `CheckoutSession` with the updated server response.

The explicit-ID API (`client.checkouts.setCustomer(checkoutId, ...)`) still works alongside the fluent API.

**Do NOT modify `src/session.ts`** — it delegates to `Checkouts` methods and stays stable.

## Sub-resources

When a domain has many related operations, use sub-resource classes:

```typescript
export class SubResource extends Resource { /* methods */ }

export class ParentResource extends Resource {
  readonly sub: SubResource;
  constructor(client: ApiClient, defaults: HyperfoldCheckoutOptions) {
    super(client, defaults);
    this.sub = new SubResource(client, defaults);
  }
}
```

Examples: `client.checkouts.items.add()`, `client.checkouts.items.remove()`

## Verification

After updating, run `npx tsc --noEmit` in `sdk/typescript/` to verify the types compile. All paths in the resource methods must exactly match paths in the schema.

## Instructions

1. Read `sdk/typescript/src/schema.d.ts` to identify all paths and their methods
2. Read each existing `sdk/typescript/src/resources/*.ts` file
3. Compare against the schema — add new methods for new paths, remove methods for deleted paths, fix signatures for changed paths
4. Update `sdk/typescript/src/checkout.ts` if new resource classes were added
5. Update `sdk/typescript/src/index.ts` if exports changed
6. Run `npx tsc --noEmit` in `sdk/typescript/` to verify
