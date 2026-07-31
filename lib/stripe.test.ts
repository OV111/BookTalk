import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("requireStripeSecretKey", () => {
  const originalKey = process.env.STRIPE_SECRET_KEY;

  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    process.env.STRIPE_SECRET_KEY = originalKey;
  });

  it("throws a clear error when STRIPE_SECRET_KEY is unset", async () => {
    delete process.env.STRIPE_SECRET_KEY;
    // The module also constructs the Stripe client at import time using the
    // same guard, so importing it with no key set throws immediately.
    await expect(import("./stripe")).rejects.toThrow(
      /STRIPE_SECRET_KEY is not set/,
    );
  });

  it("returns the key when set", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_123";
    const { requireStripeSecretKey } = await import("./stripe");
    expect(requireStripeSecretKey()).toBe("sk_test_123");
  });
});
