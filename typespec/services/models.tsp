import "@typespec/http";
import "../common.tsp";

using TypeSpec.Http;

namespace HyperfoldCheckout.Service;

model TimeSlot {
  startTime: HyperfoldCheckout.Timestamp;
  endTime: HyperfoldCheckout.Timestamp;
  available: boolean;
}

model ServiceSummary {
  id: string;
  merchantId: string;
  name: string;
  description?: string;
  price: HyperfoldCheckout.BigDecimalString;
  currency: HyperfoldCheckout.Currency;
  category?: string;
  imageUrl?: string;
  available: boolean;

  @doc("ISO 8601 duration (e.g. PT1H, PT30M)")
  duration?: string;
}

model ServiceDetails extends ServiceSummary {
  serviceType: string;
  attributes?: HyperfoldCheckout.StringMap;
  availableSlots?: TimeSlot[];
  createdAt: HyperfoldCheckout.Timestamp;
}
