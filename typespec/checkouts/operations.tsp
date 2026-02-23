import "@typespec/http";
import "@typespec/rest";
import "../common.tsp";
import "./models.tsp";

using TypeSpec.Http;
using TypeSpec.Rest;

namespace HyperfoldCheckout.Checkout;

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
      currency: HyperfoldCheckout.Currency;
      items?: {
        productId?: string;
        serviceId?: string;
        name: string;
        quantity: int32;
        unitPrice: HyperfoldCheckout.BigDecimalString;
        metadata?: HyperfoldCheckout.StringMap;
      }[];
      customer?: CustomerDetails;
      billing?: Address;
      delivery?: DeliveryDetails;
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
      billing?: Address;
      delivery?: DeliveryDetails;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;

  @route("{checkoutId}")
  @delete cancel(
    @path checkoutId: string,
  ): {
    @statusCode statusCode: 204;
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkouts/{checkoutId}/items")
interface CheckoutItems {
  @post add(
    @path checkoutId: string,
    @body body: {
      productId?: string;
      serviceId?: string;
      name: string;
      quantity: int32;
      unitPrice: HyperfoldCheckout.BigDecimalString;
      metadata?: HyperfoldCheckout.StringMap;
    },
  ): {
    @statusCode statusCode: 201;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;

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
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;

  @route("{itemId}")
  @delete remove(
    @path checkoutId: string,
    @path itemId: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.InternalError;
}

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
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;
}

@route("/v1/checkouts/{checkoutId}/delivery")
interface CheckoutDelivery {
  @put set(
    @path checkoutId: string,
    @body body: DeliveryDetails,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      data: CheckoutSessionDetails;
    };
  } | HyperfoldCheckout.NotFoundError | HyperfoldCheckout.ValidationError | HyperfoldCheckout.InternalError;
}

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
