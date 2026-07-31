import { describe, expect, it } from "vitest";
import { PLAN_DISPLAY, PLAN_LIMITS, PLAN_PRICE_ENV } from "@/lib/subscription-constants";

describe("PLAN_DISPLAY", () => {
  it("has an entry for every plan in PLAN_LIMITS", () => {
    expect(Object.keys(PLAN_DISPLAY).sort()).toEqual(
      Object.keys(PLAN_LIMITS).sort(),
    );
  });

  it("mirrors maxBooks from PLAN_LIMITS so the two never drift", () => {
    for (const plan of Object.keys(PLAN_LIMITS) as (keyof typeof PLAN_LIMITS)[]) {
      expect(PLAN_DISPLAY[plan].maxBooks).toBe(PLAN_LIMITS[plan].maxBooks);
    }
  });

  it("free plan is free", () => {
    expect(PLAN_DISPLAY.free.priceUsd).toBe(0);
  });

  it("paid plans have a price env var mapping", () => {
    expect(PLAN_PRICE_ENV.standard).toBe("STRIPE_PRICE_ID_STANDARD");
    expect(PLAN_PRICE_ENV.pro).toBe("STRIPE_PRICE_ID_PRO");
  });
});
