export class HyperfoldCheckoutError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "HyperfoldCheckoutError";
    this.status = status;
    this.body = body;
  }
}
