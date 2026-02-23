import "@typespec/http";
import "@typespec/rest";
import "../common.tsp";
import "./models.tsp";

using TypeSpec.Http;
using TypeSpec.Rest;

namespace HyperfoldCheckout.Checkout;

// ── Item input (shared by create, add, batch, set) ──────

model CreateItemInput {
  productId?: string;
  serviceId?: string;
  name: string;
  quantity: int32;
  unitPrice: HyperfoldCheckout.BigDecimalString;
  metadata?: HyperfoldCheckout.StringMap;
}

// ── Checkouts ───────────────────────────────────────────

@route("/v1/checkouts")
interface Checkouts {
  @get list(
    @query status?: string,
    @query merchantId?: string,
    @query page?: int32,
    @query size?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.InternalError;

  @post create(
    @body body: {
      merchantId: string;
      currency?: HyperfoldCheckout.Currency;
      items?: CreateItemInput[];
      customer?: CustomerDetails;
      billing?: BillingDetails;
      fulfilment?: FulfilmentDetails;
    },
  ): {
    @statusCode statusCode: 201;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;

  @route("{checkoutId}")
  @get get(
    @path checkoutId: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;

  @route("{checkoutId}")
  @patch(#{implicitOptionality: true}) update(
    @path checkoutId: string,
    @body body: {
      customer?: CustomerDetails;
      billing?: BillingDetails;
      fulfilment?: FulfilmentDetails;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;

  @route("{checkoutId}")
  @delete cancel(
    @path checkoutId: string,
  ): {
    @statusCode statusCode: 204;
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

// ── Items (single + batch) ──────────────────────────────

@route("/v1/checkouts/{checkoutId}/items")
interface CheckoutItems {
  @doc("Replace all items in the basket")
  @put set(
    @path checkoutId: string,
    @body body: {
      items: CreateItemInput[];
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;

  @doc("Add a single item to the basket")
  @post add(
    @path checkoutId: string,
    @body body: CreateItemInput,
  ): {
    @statusCode statusCode: 201;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;

  @route("batch")
  @doc("Add multiple items to the basket in a single request")
  @post addBatch(
    @path checkoutId: string,
    @body body: {
      items: CreateItemInput[];
    },
  ): {
    @statusCode statusCode: 201;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;

  @route("remove")
  @doc("Remove multiple items from the basket by their IDs")
  @post removeBatch(
    @path checkoutId: string,
    @body body: {
      itemIds: string[];
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;

  @route("{itemId}")
  @patch(#{implicitOptionality: true}) update(
    @path checkoutId: string,
    @path itemId: string,
    @body body: {
      quantity?: int32;
      metadata?: HyperfoldCheckout.StringMap;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;

  @route("{itemId}")
  @delete remove(
    @path checkoutId: string,
    @path itemId: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

// ── Customer ────────────────────────────────────────────

@route("/v1/checkouts/{checkoutId}/customer")
interface CheckoutCustomer {
  @put set(
    @path checkoutId: string,
    @body body: CustomerDetails,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

// ── Billing ─────────────────────────────────────────────

@route("/v1/checkouts/{checkoutId}/billing")
interface CheckoutBilling {
  @put set(
    @path checkoutId: string,
    @body body: BillingDetails,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

// ── Fulfilment ──────────────────────────────────────────

@route("/v1/checkouts/{checkoutId}/fulfilment")
interface CheckoutFulfilment {
  @put set(
    @path checkoutId: string,
    @body body: FulfilmentDetails,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

// ── Complete ────────────────────────────────────────────

@route("/v1/checkouts/{checkoutId}/complete")
interface CheckoutComplete {
  @post complete(
    @path checkoutId: string,
    @body body: {
      agenticPaymentToken: string;
      amount?: HyperfoldCheckout.BigDecimalString;
      currency?: HyperfoldCheckout.Currency;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

// ── Recommendations ─────────────────────────────────────

@route("/v1/checkouts/{checkoutId}/recommendations")
interface CheckoutRecommendations {
  @doc("Get recommended items for the current checkout basket")
  @get list(
    @path checkoutId: string,
    @query limit?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: RecommendedItem[];
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}

// ── Collection Slots ────────────────────────────────────

@route("/v1/checkouts/{checkoutId}/collection-slots")
interface CheckoutCollectionSlots {
  @doc("List available collection time slots for a checkout")
  @get list(
    @path checkoutId: string,
    @query date?: string,
    @query locationId?: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CollectionSlot[];
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}
