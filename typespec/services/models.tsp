import "@typespec/http";
import "../common.tsp";

using TypeSpec.Http;

namespace HyperfoldCheckout.Service;

model TimeSlot {
  start_time: HyperfoldCheckout.Timestamp;
  end_time: HyperfoldCheckout.Timestamp;
  available: boolean;
}

model ServiceSummary {
  id: string;
  merchant_id: string;
  name: string;
  description?: string;
  price: HyperfoldCheckout.Money;
  category?: string;
  image_url?: string;
  available: boolean;

  @doc("ISO 8601 duration (e.g. PT1H, PT30M)")
  duration?: string;
}

model ServiceDetails extends ServiceSummary {
  service_type: string;
  attributes?: HyperfoldCheckout.StringMap;
  available_slots?: TimeSlot[];
  created_at: HyperfoldCheckout.Timestamp;
}
