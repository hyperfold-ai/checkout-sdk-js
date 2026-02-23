import "@typespec/http";
import "@typespec/rest";
import "@typespec/openapi";
import "@typespec/openapi3";

import "./common.tsp";
import "./merchants";
import "./products";
import "./services";
import "./checkouts";

using TypeSpec.Http;
using TypeSpec.OpenAPI;

@service(#{
  title: "Hyperfold Checkout API",
})
@info(#{
  version: "2025-01-01",
})
@useAuth(BearerAuth)
@server("https://checkout.api.hyperfold.io", "Production")
namespace HyperfoldCheckout;
