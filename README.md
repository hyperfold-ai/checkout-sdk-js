# Checkout SDK

TypeScript SDK for the Hyperfold Checkout API. Provides an idiomatic, fully-typed client for managing checkout sessions, product discovery, and agentic payment flows.

## Quick start

```bash
npm install @hyperfold-ai/checkout-sdk
```

```typescript
import HyperfoldCheckout from "@hyperfold-ai/checkout-sdk";

const client = new HyperfoldCheckout({ apiKey: "hf_checkout_live_xxxx" });

// Create a checkout session (only merchantId is required)
const session = await client.checkouts.create({
  merchantId: "merchant_123",
});

// Add items
const updated = await session.items.add({
  name: "Organic Sourdough Bread",
  quantity: 2,
  unitPrice: "4.50",
});

// Set customer and complete
await updated.setCustomer({ email: "alice@example.com" });
await updated.complete({ agenticPaymentToken: "apt_live_xxxx" });
```

## Installation

### Prerequisites

- Node.js 18+
- TypeScript 5.0+

### npm / pnpm / yarn

```bash
npm install @hyperfold-ai/checkout-sdk
# or
pnpm add @hyperfold-ai/checkout-sdk
# or
yarn add @hyperfold-ai/checkout-sdk
```

> [!NOTE]
> The package is published to GitHub Packages. Configure your `.npmrc`:
> ```
> @hyperfold-ai:registry=https://npm.pkg.github.com
> ```

## Usage

### Search products

```typescript
// Filter-based search
const results = await client.products.search({
  query: "organic coffee",
  category: "Grocery",
  maxPrice: "15.00",
});

// Agentic extraction from natural language
const extracted = await client.products.extract({
  prompt: "I need sourdough bread, free-range eggs, and butter for a family brunch",
  maxTokens: 65536,
});
```

### Merchant capabilities

```typescript
const caps = await client.merchants.capabilities("merchant_123");

console.log(caps.data.currencies);      // ["GBP", "EUR", "USD"]
console.log(caps.data.paymentMethods);   // ["card", "apple_pay", "google_pay"]
console.log(caps.data.deliveryMethods);  // ["SHIPPING", "COLLECTION", "DIGITAL"]
```

### Checkout session (fluent API)

```typescript
const session = await client.checkouts.create({ merchantId: "merchant_123" });

// Batch add items
const withItems = await session.items.addBatch({
  items: [
    { name: "Coffee Beans", quantity: 1, unitPrice: "12.99" },
    { name: "Oat Milk", quantity: 2, unitPrice: "1.80" },
  ],
});

// Set customer, billing, and fulfilment
await withItems.setCustomer({ email: "alice@example.com", firstName: "Alice" });
await withItems.setBilling({
  address: { line1: "42 High St", city: "London", postalCode: "SW1A 1AA", country: "GB" },
});
await withItems.setFulfilment({
  method: "SHIPPING",
  shipping: {
    address: { line1: "42 High St", city: "London", postalCode: "SW1A 1AA", country: "GB" },
  },
});

// Get recommendations before completing
const recs = await withItems.recommendations({ limit: 3 });

// Complete with payment
await withItems.complete({ agenticPaymentToken: "apt_live_xxxx" });
```

### Collection journey

```typescript
const session = await client.checkouts.create({ merchantId: "merchant_123" });

// Browse available collection slots
const slots = await session.collectionSlots({ date: "2025-06-15", locationId: "loc_001" });
const slot = slots.data?.find((s) => s.available);

// Set collection fulfilment
await session.setFulfilment({
  method: "COLLECTION",
  collection: {
    locationId: "loc_001",
    slot,
    collectorName: "Alice Smith",
    collectorPhone: "+44 7700 900000",
  },
});
```

### Explicit-ID API

The explicit-ID API is always available alongside the fluent API:

```typescript
const session = await client.checkouts.create({ merchantId: "merchant_123" });
const id = session.id;

await client.checkouts.items.add(id, { name: "Coffee", quantity: 1, unitPrice: "4.50" });
await client.checkouts.setCustomer(id, { email: "alice@example.com" });
await client.checkouts.billing.set(id, { address: { line1: "42 High St", city: "London", postalCode: "SW1A 1AA", country: "GB" } });
await client.checkouts.fulfilment.set(id, { method: "SHIPPING", shipping: { address: { line1: "42 High St", city: "London", postalCode: "SW1A 1AA", country: "GB" } } });
await client.checkouts.complete(id, { agenticPaymentToken: "apt_live_xxxx" });
```

### Per-request API key

```typescript
// Override on a single call
const data = await client.products.search({ query: "shoes" }, {
  apiKey: "different-api-key",
});

// Or use withApiKey() for zero-allocation key switching
const shared = new HyperfoldCheckout();
await shared.withApiKey(userApiKey).products.search({ query: "shoes" });
```

### Error handling

```typescript
import { HyperfoldCheckoutError } from "@hyperfold-ai/checkout-sdk";

try {
  await client.checkouts.get("nonexistent");
} catch (error) {
  if (error instanceof HyperfoldCheckoutError) {
    console.log(error.status);  // 404
    console.log(error.message); // "Not found"
    console.log(error.body);    // raw response body
  }
}
```

## Configuration

| Option | Description | Default |
|--------|-------------|---------|
| `apiKey` | API key for `Authorization: Bearer` header | --- |
| `baseUrl` | API base URL | `https://checkout.api.hyperfold.io` |

Both options can be passed to the constructor:

```typescript
const client = new HyperfoldCheckout({
  apiKey: process.env.HYPERFOLD_CHECKOUT_API_KEY,
  baseUrl: "https://checkout.api.hyperfold.io",
});
```

## Architecture

```
typespec/             TypeSpec API definitions (source of truth)
  ├── common.tsp        Shared scalars, pagination, errors
  ├── main.tsp          Service root
  ├── checkouts/        Checkout session models & operations
  ├── merchants/        Merchant models & operations
  ├── products/         Product models & operations
  └── services/         Service models & operations

spec/                 Generated OpenAPI 3.0 spec
  └── openapi.yaml

sdk/                  @hyperfold-ai/checkout-sdk package
  └── src/
      ├── checkout.ts     Main HyperfoldCheckout client class
      ├── session.ts      Fluent CheckoutSession wrapper
      ├── resource.ts     Base Resource class
      ├── client.ts       Low-level openapi-fetch client
      ├── error.ts        HyperfoldCheckoutError
      ├── types.ts        Option interfaces
      ├── schema.d.ts     Generated types (from OpenAPI spec)
      └── resources/      Domain resource classes
          ├── checkouts.ts
          ├── merchants.ts
          ├── products.ts
          └── services.ts

examples/             Runnable examples
```

The build pipeline: **TypeSpec** &rarr; **OpenAPI spec** &rarr; **openapi-typescript** (types) &rarr; **openapi-fetch** (runtime)

## Development

### Prerequisites

- Node.js 18+
- [pnpm](https://pnpm.io/) 9+

### Setup

```bash
git clone git@github.com:hyperfold-ai/checkout-sdk-js.git
cd checkout-sdk-js
make install
```

### Build

```bash
# Build everything (TypeSpec -> OpenAPI -> SDK)
make sdk

# TypeSpec only
make build

# Format TypeSpec files
make format
```

### Versioning

```bash
make bump-patch   # 0.1.0 -> 0.1.1
make bump-minor   # 0.1.0 -> 0.2.0
make bump-major   # 0.1.0 -> 1.0.0
```

### Publishing

```bash
export GITHUB_TOKEN=ghp_xxxx
make publish
```

### Running examples

```bash
export HYPERFOLD_CHECKOUT_API_KEY=hf_checkout_live_xxxx
cd examples
pnpm tsx create-checkout.ts
pnpm tsx basket-management.ts
pnpm tsx collection-journey.ts
pnpm tsx merchant-capabilities.ts
pnpm tsx product-recommendations.ts
pnpm tsx search-products.ts
pnpm tsx search-merchants.ts
pnpm tsx search-services.ts
pnpm tsx error-handling.ts
```

## API reference

### Resources

| Resource | Methods |
|----------|---------|
| `client.merchants` | `search`, `get`, `extract`, `capabilities` |
| `client.products` | `search`, `get`, `extract`, `recommendations` |
| `client.services` | `search`, `get`, `extract` |
| `client.checkouts` | `list`, `create`, `get`, `update`, `cancel`, `setCustomer`, `complete`, `recommendations`, `collectionSlots` |
| `client.checkouts.items` | `add`, `addBatch`, `set`, `update`, `remove`, `removeBatch` |
| `client.checkouts.billing` | `set` |
| `client.checkouts.fulfilment` | `set` |

### CheckoutSession (fluent)

Returned by `create()` and `get()`. Bound methods that don't require passing `checkoutId`:

| Method | Description |
|--------|-------------|
| `session.items.add(body)` | Add a single item |
| `session.items.addBatch(body)` | Add multiple items |
| `session.items.set(body)` | Replace all items |
| `session.items.update(itemId, body)` | Update item quantity/metadata |
| `session.items.remove(itemId)` | Remove a single item |
| `session.items.removeBatch(body)` | Remove multiple items |
| `session.setCustomer(body)` | Set customer details |
| `session.setBilling(body)` | Set billing address |
| `session.setFulfilment(body)` | Set fulfilment (shipping/collection) |
| `session.complete(body)` | Complete with payment token |
| `session.cancel()` | Cancel the session |
| `session.refresh()` | Re-fetch from server |
| `session.recommendations(query?)` | Get basket recommendations |
| `session.collectionSlots(query?)` | Browse collection time slots |

### Checkout status lifecycle

```
OPEN -> READY -> PAYMENT_PENDING -> COMPLETED
                                 -> CANCELLED
                                 -> EXPIRED
```

- **OPEN** --- Session created, items can be modified
- **READY** --- All required info present, ready for payment
- **PAYMENT_PENDING** --- Payment initiated, basket locked
- **COMPLETED** --- Payment succeeded
- **CANCELLED** --- Explicitly cancelled
- **EXPIRED** --- Session timed out
