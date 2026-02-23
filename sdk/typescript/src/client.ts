import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "./schema.js";

export type CheckoutClientOptions = {
  baseUrl: string;
  apiKey?: string;
};

export function createCheckoutClient(options: CheckoutClientOptions) {
  const client = createClient<paths>({ baseUrl: options.baseUrl });

  if (options.apiKey) {
    const authMiddleware: Middleware = {
      async onRequest({ request }) {
        request.headers.set("Authorization", `Bearer ${options.apiKey!}`);
        return request;
      },
    };
    client.use(authMiddleware);
  }

  return client;
}
