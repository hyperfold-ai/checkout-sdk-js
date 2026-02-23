import "@typespec/http";

using TypeSpec.Http;

namespace HyperfoldCheckout;

// ── Scalars ─────────────────────────────────────────────

@doc("ISO-8601 date-time string")
@pattern("^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?(Z|[+-]\\d{2}:\\d{2})$")
scalar Timestamp extends string;

@doc("Decimal number as string for precision (e.g. monetary amounts)")
scalar BigDecimalString extends string;

@doc("ISO-4217 currency code")
@minLength(3)
@maxLength(3)
scalar Currency extends string;

// ── Type Aliases ────────────────────────────────────────

alias StringMap = Record<string>;
alias DocumentMap = Record<unknown>;

// ── Pagination ──────────────────────────────────────────

model PaginationInfo {
  page: int32;
  size: int32;
  totalItems: int64;
  totalPages: int32;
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
