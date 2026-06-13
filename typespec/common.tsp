import "@typespec/http";

using TypeSpec.Http;

namespace HyperfoldCheckout;

// ── Scalars ─────────────────────────────────────────────

@doc("ISO-8601 date-time string")
@pattern("^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?(Z|[+-]\\d{2}:\\d{2})$")
scalar Timestamp extends string;

@doc("ISO-4217 currency code")
@minLength(3)
@maxLength(3)
scalar Currency extends string;

// ── Type Aliases ────────────────────────────────────────

alias StringMap = Record<string>;
alias DocumentMap = Record<unknown>;

// ── Money ──────────────────────────────────────────────

@doc("Monetary amount in minor units (e.g. 1500 = $15.00)")
model Money {
  @doc("Amount in minor units (e.g. cents)")
  amount: int64;

  @doc("ISO-4217 currency code")
  currency: Currency;
}

// ── Input ──────────────────────────────────────────────

@doc("Input modality for prompt-first interactions")
enum InputType {
  text,
  voice,
  image,
  photo,
}

@doc("Multimodal input for prompt-first interactions")
model Input {
  type: InputType;

  @doc("Natural-language description or prompt")
  prompt?: string;

  @doc("URL for image or photo inputs")
  image_url?: url;

  @doc("Optional hint to guide interpretation (e.g. 'Items from the top shelf')")
  hint?: string;
}

// ── Checkout Options ───────────────────────────────────

@doc("Agentic checkout configuration")
model CheckoutOptions {
  @doc("Allow splitting across merchants for best pricing")
  multi_merchant?: boolean;

  @doc("Run price optimisation across resolved items")
  price_optimise?: boolean;

  @doc("Preferred delivery slot (e.g. 'saturday_am')")
  delivery_window?: string;
}

// ── Pagination ──────────────────────────────────────────

model PaginationInfo {
  page: int32;
  size: int32;
  total_items: int64;
  total_pages: int32;
}

// ── Error Models ────────────────────────────────────────

model ErrorDetail {
  field?: string;
  message: string;
}

@error
model ValidationError {
  @statusCode statusCode: 400;
  message: string;
  errors?: ErrorDetail[];
}

@error
model NotFoundError {
  @statusCode statusCode: 404;
  message: string;
}

@error
model ConflictError {
  @statusCode statusCode: 409;
  message: string;
}

@error
model InternalError {
  @statusCode statusCode: 500;
  message: string;
}
