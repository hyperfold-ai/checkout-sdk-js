import "@typespec/http";
import "@typespec/rest";
import "../common.tsp";
import "./models.tsp";

using TypeSpec.Http;
using TypeSpec.Rest;

namespace HyperfoldCheckout.Checkout;

// ── Item input (for direct item creation) ──────────────

model CreateItemInput {
  product_id?: string;
  service_id?: string;
  name: string;
  quantity: int32;
  unit_price: HyperfoldCheckout.Money;
  metadata?: HyperfoldCheckout.StringMap;
}

// ── Checkout Sessions (standard CRUD) ──────────────────

@route("/v1/checkout/sessions")
interface CheckoutSessions {
  @doc("List checkout sessions")
  @get list(
    @query status?: string,
    @query page?: int32,
    @query size?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionSummary[];
      pagination?: HyperfoldCheckout.PaginationInfo;
    };
  } | HyperfoldCheckout.InternalError;

  @doc("Create a new checkout session from any input modality")
  @post create(
    @body body: {
      user_id?: string;
      input?: HyperfoldCheckout.Input;
      items?: CreateItemInput[];
      context?: boolean;
      options?: HyperfoldCheckout.CheckoutOptions;
    },
  ): {
    @statusCode statusCode: 201;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;

  @route("{session_id}")
  @doc("Get a checkout session by ID")
  @get get(
    @path session_id: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;

  @route("{session_id}")
  @doc("Update a checkout session — add/remove items, change delivery, or update details")
  @patch(#{implicitOptionality: true}) update(
    @path session_id: string,
    @body body: {
      input?: HyperfoldCheckout.Input;
      add?: CatalogueItemInput[];
      remove?: string[];
      delivery_window?: string;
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

}

// ── Items sub-resource ─────────────────────────────────

@route("/v1/checkout/sessions/{session_id}/items")
interface CheckoutItems {
  @doc("List items in the checkout basket")
  @get list(
    @path session_id: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: BasketItem[];
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;

  @doc("Add items to the checkout — via prompt, image, or direct input")
  @post add(
    @path session_id: string,
    @body body: {
      input?: HyperfoldCheckout.Input;
      items?: CreateItemInput[];
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;

  @doc("Replace all items in the basket")
  @put set(
    @path session_id: string,
    @body body: {
      items: CreateItemInput[];
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;

  @route("{item_id}")
  @doc("Update an item's quantity or metadata")
  @patch(#{implicitOptionality: true}) update(
    @path session_id: string,
    @path item_id: string,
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

  @route("{item_id}")
  @doc("Remove an item from the basket")
  @delete remove(
    @path session_id: string,
    @path item_id: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

// ── Custom Actions (Google AIP colon syntax) ───────────

@route("/v1/checkout/sessions/{session_id}:place")
@doc("Finalise the session and place the order")
interface CheckoutSessionPlace {
  @post place(
    @path session_id: string,
    @body body: {
      wallet_id: string;
      split_by_merchant?: boolean;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/sessions/{session_id}:cancel")
@doc("Cancel and expire a checkout session that is no longer needed")
interface CheckoutSessionCancel {
  @post cancel(
    @path session_id: string,
    @body body?: {
      @doc("Optional reason for cancellation")
      reason?: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

// ── Sub-resources ──────────────────────────────────────

@route("/v1/checkout/sessions/{session_id}/customer")
interface CheckoutCustomer {
  @doc("Set customer details on a checkout session")
  @put set(
    @path session_id: string,
    @body body: CustomerDetails,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/sessions/{session_id}/billing")
interface CheckoutBilling {
  @doc("Set billing details on a checkout session")
  @put set(
    @path session_id: string,
    @body body: BillingDetails,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/sessions/{session_id}/fulfilment")
interface CheckoutFulfilment {
  @doc("Set fulfilment details on a checkout session")
  @put set(
    @path session_id: string,
    @body body: FulfilmentDetails,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.ConflictError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/sessions/{session_id}/fulfilment/methods")
interface CheckoutFulfilmentMethods {
  @doc("List available fulfilment methods for this session based on basket contents and delivery address")
  @get list(
    @path session_id: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: FulfilmentMethod[];
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/sessions/{session_id}/fulfilment/slots")
interface CheckoutFulfilmentSlots {
  @doc("List available time slots for a fulfilment method")
  @get list(
    @path session_id: string,
    @query type: FulfilmentType;
    @query date?: string;
    @query location_id?: string;
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: FulfilmentSlot[];
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkout/sessions/{session_id}/recommendations")
interface CheckoutRecommendations {
  @doc("Get recommended items for the current checkout basket")
  @get list(
    @path session_id: string,
    @query limit?: int32,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: RecommendedItem[];
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}
