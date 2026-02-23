import "@typespec/http";
import "../common.tsp";

using TypeSpec.Http;

namespace HyperfoldCheckout.Merchant;

model OperatingHours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

model MerchantAddress {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

model MerchantSummary {
  id: string;
  name: string;
  description?: string;
  category: string;
  logoUrl?: string;
  rating?: float32;
}

model MerchantDetails extends MerchantSummary {
  address?: MerchantAddress;
  website?: string;
  phone?: string;
  email?: string;
  operatingHours?: OperatingHours;
  capabilities: string[];
  createdAt: HyperfoldCheckout.Timestamp;
}
