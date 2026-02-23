# Update Idiomatic SDK

Regenerate the idiomatic TypeScript SDK wrapper at `sdk/src/` to match the current OpenAPI schema.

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

// Discover merchant capabilities
const caps = await client.merchants.capabilities("merchant_123");
console.log(caps.data.currencies);  // ["GBP", "EUR", "USD"]

// Agentic prompt extraction (POST)
const extracted = await client.products.extract({
  prompt: "I need organic bread, eggs, and butter for a family brunch",
  maxTokens: 65536,
});

// Product recommendations
const recs = await client.products.recommendations({
  productIds: "prod_001,prod_002",
  limit: 5,
});

// Create checkout — only merchantId is required, returns a fluent CheckoutSession
const session = await client.checkouts.create({
  merchantId: "merchant_123",
});

// Fluent API — each call returns a new CheckoutSession
const withItem = await session.items.add({ name: "Coffee", quantity: 1, unitPrice: "12.99" });
const withBatch = await withItem.items.addBatch({ items: [
  { name: "Eggs", quantity: 1, unitPrice: "3.99" },
  { name: "Milk", quantity: 2, unitPrice: "1.80" },
]});
await withBatch.setCustomer({ email: "alice@example.com" });
await withBatch.setBilling({ address: { line1: "42 High St", city: "London", postalCode: "SW1A 1AA", country: "GB" } });
await withBatch.setFulfilment({ method: "SHIPPING", shipping: { address: { line1: "42 High St", city: "London", postalCode: "SW1A 1AA", country: "GB" } } });
await withBatch.complete({ agenticPaymentToken: "apt_live_xxxx" });

// Basket operations
await session.items.set({ items: [...] });            // replace all items
await session.items.removeBatch({ itemIds: [...] });   // remove multiple items

// Checkout recommendations
const checkoutRecs = await session.recommendations({ limit: 5 });

// Collection slots
const slots = await session.collectionSlots({ date: "2025-06-15", locationId: "loc_001" });

// Explicit-ID API still works
await client.checkouts.setCustomer(session.id, { email: "alice@example.com" });
await client.checkouts.billing.set(session.id, { address: { ... } });
await client.checkouts.fulfilment.set(session.id, { method: "SHIPPING", ... });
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

### GET with path + query params (sub-resource read)

```typescript
async recommendations(
  checkoutId: string,
  query?: paths["/v1/checkouts/{checkoutId}/recommendations"]["get"]["parameters"]["query"],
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

### PUT with path param (sub-resource set)

```typescript
async set(
  checkoutId: string,
  body: paths["/v1/checkouts/{checkoutId}/billing"]["put"]["requestBody"]["content"]["application/json"],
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
- `.items` — `CheckoutSessionItems` with bound item operations:
  - `.add()` — add a single item
  - `.addBatch()` — add multiple items
  - `.set()` — replace all items
  - `.update()` — update a single item's quantity/metadata
  - `.remove()` — remove a single item
  - `.removeBatch()` — remove multiple items
- `.setCustomer()` — set customer details
- `.setBilling()` — set billing address and company details
- `.setFulfilment()` — set fulfilment method (shipping, collection, digital, click & collect)
- `.update()`, `.complete()`, `.cancel()`, `.refresh()`
- `.recommendations()` — get recommended items for the basket
- `.collectionSlots()` — browse available collection time slots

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

Current sub-resources:
- `client.checkouts.items` — `CheckoutItems` (add, addBatch, set, update, remove, removeBatch)
- `client.checkouts.billing` — `CheckoutBilling` (set)
- `client.checkouts.fulfilment` — `CheckoutFulfilment` (set)

## Verification

After updating, run `npx tsc --noEmit` in `sdk/` to verify the types compile. All paths in the resource methods must exactly match paths in the schema.

## Instructions

1. Read `sdk/src/schema.d.ts` to identify all paths and their methods
2. Read each existing `sdk/src/resources/*.ts` file
3. Compare against the schema — add new methods for new paths, remove methods for deleted paths, fix signatures for changed paths
4. Update `sdk/src/checkout.ts` if new resource classes were added
5. Update `sdk/src/index.ts` if exports changed
6. Run `npx tsc --noEmit` in `sdk/` to verify
