# Checkout SDK

TypeScript SDK for the Hyperfold Checkout API. Provides an idiomatic, prompt-first client for managing checkout sessions, product discovery, and agentic payment flows across any industry vertical.

## Quick start

```bash
npm install @hyperfold-ai/checkout-sdk
```

```typescript
import Hyperfold from "@hyperfold-ai/checkout-sdk";

const hf = new Hyperfold({ apiKey: "hf_live_..." });

// Create a checkout session from natural language
const session = await hf.checkout.sessions.create({
  user_id: "usr_abc123",
  input: {
    type: "text",
    prompt: "Order my usual weekly groceries for Saturday",
  },
  context: true,
  options: {
    multi_merchant: true,
    price_optimise: true,
    delivery_window: "saturday_am",
  },
});

// Add items from a photo
await session.items.add({
  input: {
    type: "photo",
    image_url: "https://example.com/shopping-list.jpg",
    hint: "Items from the top shelf",
  },
});

// Choose fulfilment and place order
const methods = await session.fulfilment.methods();
const slots = await session.fulfilment.slots({ type: "delivery", date: "2025-06-14" });
await session.fulfilment.set({ type: "delivery", slot_id: slots.data[0].id, shipping: { ... } });
await session.place({ wallet_id: "wal_7kx9m2", split_by_merchant: true });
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

### Prompt-first checkout

All checkout interactions accept multimodal input — text, voice, image, or photo:

```typescript
import Hyperfold from "@hyperfold-ai/checkout-sdk";

const hf = new Hyperfold({ apiKey: "hf_live_..." });

// Text prompt
const session = await hf.checkout.sessions.create({
  input: { type: "text", prompt: "Book a return to Barcelona next Friday, window seat" },
  context: true,
});

// Voice command (gaming, in-car, smart home)
const session = await hf.checkout.sessions.create({
  input: { type: "voice", prompt: "Buy the legendary sword pack" },
  context: true,
});

// Photo (snap a menu, prescription, outfit, damaged car part)
const session = await hf.checkout.sessions.create({
  input: {
    type: "photo",
    image_url: "https://example.com/restaurant-menu.jpg",
    hint: "The truffle tagliatelle and the burrata starter",
  },
  context: true,
});
```

### Search & discover products

```typescript
// Filter-based search
const results = await hf.checkout.products.search({
  query: "organic coffee",
  category: "Grocery",
  max_price: "1500",
});

// Agentic extraction from natural language
const extracted = await hf.checkout.products.extract({
  prompt: "I need sourdough bread, free-range eggs, and butter for a family brunch",
  max_tokens: 65536,
});
```

### Merchant capabilities

```typescript
const caps = await hf.checkout.merchants.capabilities("merchant_123");

console.log(caps.data.currencies);       // ["GBP", "EUR", "USD"]
console.log(caps.data.payment_methods);   // ["card", "apple_pay", "google_pay"]
console.log(caps.data.delivery_methods);  // ["delivery", "collection", "digital"]
```

### Checkout session (fluent API)

```typescript
const session = await hf.checkout.sessions.create({
  input: { type: "text", prompt: "Two club sandwiches and a sparkling water" },
  context: true,
});

// Add more items
const withExtras = await session.items.add({
  input: { type: "text", prompt: "Add a chocolate brownie" },
});

// Or add directly
const withDirect = await withExtras.items.add({
  items: [
    { name: "Flat White", quantity: 2, unit_price: { amount: 350, currency: "GBP" } },
  ],
});

// Set customer and billing
await withDirect.setCustomer({ email: "alice@example.com", first_name: "Alice" });
await withDirect.setBilling({
  address: { line1: "42 High St", city: "London", postal_code: "SW1A 1AA", country: "GB" },
});

// Fulfilment — discover methods, browse slots, set
const methods = await withDirect.fulfilment.methods();
const slots = await withDirect.fulfilment.slots({ type: "delivery" });
await withDirect.fulfilment.set({
  type: "delivery",
  slot_id: slots.data[0].id,
  shipping: {
    address: { line1: "42 High St", city: "London", postal_code: "SW1A 1AA", country: "GB" },
  },
});

// Get recommendations before placing
const recs = await withDirect.recommendations({ limit: 3 });

// Place order
await withDirect.place({ wallet_id: "wal_abc", split_by_merchant: true });

// Or cancel
await withDirect.cancel({ reason: "Changed my mind" });
```

### Fulfilment workflow

```typescript
// 1. Discover available methods for this basket
const methods = await session.fulfilment.methods();
// → [{ type: "delivery", label: "Standard Delivery", cost: { amount: 399, currency: "GBP" }, ... },
//    { type: "collection", label: "Click & Collect", cost: null, instant: false, slots_required: true },
//    { type: "digital", label: "E-Ticket", instant: true, slots_required: false }]

// 2. Browse time slots for a method
const slots = await session.fulfilment.slots({
  type: "collection",
  date: "2025-06-15",
  location_id: "loc_001",
});

// 3. Set fulfilment
await session.fulfilment.set({
  type: "collection",
  slot_id: slots.data[0].id,
  collection: {
    location_id: "loc_001",
    collector_name: "Alice Smith",
    collector_phone: "+44 7700 900000",
  },
});
```

### Explicit-ID API

The explicit-ID API is always available alongside the fluent API:

```typescript
const session = await hf.checkout.sessions.create({ input: { type: "text", prompt: "..." } });
const id = session.id;

await hf.checkout.sessions.items.add(id, { items: [{ name: "Coffee", quantity: 1, unit_price: { amount: 450, currency: "GBP" } }] });
await hf.checkout.sessions.setCustomer(id, { email: "alice@example.com" });
await hf.checkout.sessions.setBilling(id, { address: { ... } });
await hf.checkout.sessions.fulfilment.set(id, { type: "delivery", ... });
await hf.checkout.sessions.place(id, { wallet_id: "wal_abc" });
```

### Per-request API key

```typescript
// Override on a single call
const data = await hf.checkout.products.search({ query: "shoes" }, {
  apiKey: "different-api-key",
});

// Or use withApiKey() for zero-allocation key switching
const shared = new Hyperfold();
await shared.withApiKey(userApiKey).checkout.products.search({ query: "shoes" });
```

### Error handling

```typescript
import { HyperfoldCheckoutError } from "@hyperfold-ai/checkout-sdk";

try {
  await hf.checkout.sessions.get("nonexistent");
} catch (error) {
  if (error instanceof HyperfoldCheckoutError) {
    console.log(error.status);  // 404
    console.log(error.message); // "Not found"
    console.log(error.body);    // raw response body
  }
}
```

## Industry examples

The `examples/verticals/` directory shows complete checkout flows across industries:

| Vertical | File | Scenarios |
|----------|------|-----------|
| Groceries | `groceries.ts` | Weekly shop from prompt, photo-based item addition, multi-merchant price optimisation, click & collect |
| Airlines | `airlines.ts` | Return flight booking, seat/legroom preferences, e-ticket fulfilment, rebooking |
| Gaming | `gaming.ts` | Voice-triggered in-game purchase, virtual currency, season pass, photo-based cosmetic matching |
| Travel | `travel.ts` | Multi-component trip (hotel + transfers + activities), hotel concierge voice ordering |
| Restaurants | `restaurants.ts` | Delivery ordering, photo menu ordering, group takeaway with collection |
| Healthcare | `healthcare.ts` | Photo prescription ordering, repeat prescriptions, pharmacy collection |
| Fashion | `fashion.ts` | Street style photo matching, Instagram screenshot shopping, size/colour resolution |
| Events | `events.ts` | Concert tickets, festival passes, parking/drinks add-ons, e-tickets |
| Automotive | `automotive.ts` | Service booking, photo damage assessment, voice roadside assistance |
| Education | `education.ts` | Course enrollment, certification exam booking, textbooks from syllabus photo |
| B2B | `b2b-wholesale.ts` | Bulk procurement, photo shelf replenishment, multi-supplier price optimisation |
| Home Services | `home-services.ts` | Emergency plumber via voice, photo repair quotes, annual service booking |

## Configuration

| Option | Description | Default |
|--------|-------------|---------|
| `apiKey` | API key for `Authorization: Bearer` header | --- |
| `baseUrl` | API base URL | `https://checkout.api.hyperfold.io` |

```typescript
const hf = new Hyperfold({
  apiKey: process.env.HYPERFOLD_CHECKOUT_API_KEY,
  baseUrl: "https://checkout.api.hyperfold.io",
});
```

## Architecture

```
typespec/             TypeSpec API definitions (source of truth)
  ├── common.tsp        Shared scalars, pagination, errors, Input, Money
  ├── main.tsp          Service root
  ├── checkouts/        Checkout session models & operations
  ├── merchants/        Merchant models & operations
  ├── products/         Product models & operations
  └── services/         Service models & operations

spec/                 Generated OpenAPI 3.0 spec
  └── openapi.yaml

sdk/                  @hyperfold-ai/checkout-sdk package
  └── src/
      ├── checkout.ts     Hyperfold client + Checkout namespace
      ├── session.ts      Fluent CheckoutSession wrapper
      ├── resource.ts     Base Resource class
      ├── client.ts       Low-level openapi-fetch client
      ├── error.ts        HyperfoldCheckoutError
      ├── types.ts        Option interfaces
      ├── schema.d.ts     Generated types (from OpenAPI spec)
      └── resources/      Domain resource classes
          ├── sessions.ts
          ├── merchants.ts
          ├── products.ts
          └── services.ts

examples/             Runnable examples
  ├── verticals/        Industry-specific checkout flows
  └── *.ts              SDK feature examples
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
export HYPERFOLD_CHECKOUT_API_KEY=hf_live_xxxx

# SDK features
cd examples
pnpm tsx create-checkout.ts
pnpm tsx error-handling.ts

# Industry verticals
pnpm tsx verticals/groceries.ts
pnpm tsx verticals/airlines.ts
pnpm tsx verticals/gaming.ts
pnpm tsx verticals/restaurants.ts
pnpm tsx verticals/travel.ts
pnpm tsx verticals/fashion.ts
pnpm tsx verticals/healthcare.ts
pnpm tsx verticals/events.ts
pnpm tsx verticals/automotive.ts
pnpm tsx verticals/education.ts
pnpm tsx verticals/b2b-wholesale.ts
pnpm tsx verticals/home-services.ts
```

## API reference

### Resources

| Resource | Methods |
|----------|---------|
| `hf.checkout.merchants` | `search`, `get`, `extract`, `capabilities` |
| `hf.checkout.products` | `search`, `get`, `extract`, `recommendations` |
| `hf.checkout.services` | `search`, `get`, `extract` |
| `hf.checkout.sessions` | `list`, `create`, `get`, `update`, `place`, `cancel`, `setCustomer`, `setBilling`, `recommendations` |
| `hf.checkout.sessions.items` | `list`, `add`, `set`, `update`, `remove` |
| `hf.checkout.sessions.fulfilment` | `set`, `methods`, `slots` |

### CheckoutSession (fluent)

Returned by `create()` and `get()`. Bound methods that don't require passing `sessionId`:

| Method | Description |
|--------|-------------|
| `session.items.add(body)` | Add items (prompt, image, or direct) |
| `session.items.set(body)` | Replace all items |
| `session.items.update(itemId, body)` | Update item quantity/metadata |
| `session.items.remove(itemId)` | Remove a single item |
| `session.fulfilment.methods()` | List available fulfilment methods |
| `session.fulfilment.slots(query)` | Browse time slots by method type |
| `session.fulfilment.set(body)` | Set fulfilment details |
| `session.setCustomer(body)` | Set customer details |
| `session.setBilling(body)` | Set billing address |
| `session.update(body)` | Update session (add/remove by catalogue ID, prompt) |
| `session.place(body)` | Place the order |
| `session.cancel(body?)` | Cancel/expire the session |
| `session.refresh()` | Re-fetch from server |
| `session.recommendations(query?)` | Get basket recommendations |

### Checkout status lifecycle

```
created -> priced -> placed -> fulfilled
```

- **created** --- Session created, items can be modified
- **priced** --- All items resolved and priced, ready for placement
- **placed** --- Order placed, payment processed
- **fulfilled** --- Order delivered/collected/activated
