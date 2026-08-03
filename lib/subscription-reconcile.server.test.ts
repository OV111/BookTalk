import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
  updateUserBilling: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  stripe: { subscriptions: { list: vi.fn() } },
}));

import { auth, updateUserBilling } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { reconcileSubscription } from "./subscription-reconcile.server";

describe("reconcileSubscription", () => {
  beforeEach(() => vi.clearAllMocks());

  it("does nothing when there is no signed-in user", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null as never);

    await reconcileSubscription();

    expect(stripe.subscriptions.list).not.toHaveBeenCalled();
  });

  it("does nothing when the user has no stripeCustomerId on record", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123", plan: "free" },
    } as never);

    await reconcileSubscription();

    expect(stripe.subscriptions.list).not.toHaveBeenCalled();
  });

  it("leaves the plan alone when it already matches Stripe's active subscription", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123", plan: "standard", stripeCustomerId: "cus_1" },
    } as never);
    vi.mocked(stripe.subscriptions.list).mockResolvedValue({
      data: [{ status: "active", metadata: { plan: "standard" } }],
    } as never);

    await reconcileSubscription();

    expect(updateUserBilling).not.toHaveBeenCalled();
  });

  it("downgrades to free when the subscription is no longer active", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123", plan: "standard", stripeCustomerId: "cus_1" },
    } as never);
    vi.mocked(stripe.subscriptions.list).mockResolvedValue({
      data: [{ status: "canceled", metadata: { plan: "standard" } }],
    } as never);

    await reconcileSubscription();

    expect(updateUserBilling).toHaveBeenCalledWith("user_123", { plan: "free" });
  });

  it("upgrades the cached plan when Stripe shows an active subscription that was missed", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123", plan: "free", stripeCustomerId: "cus_1" },
    } as never);
    vi.mocked(stripe.subscriptions.list).mockResolvedValue({
      data: [{ status: "trialing", metadata: { plan: "pro" } }],
    } as never);

    await reconcileSubscription();

    expect(updateUserBilling).toHaveBeenCalledWith("user_123", { plan: "pro" });
  });

  it("treats a subscription with no plan metadata as free", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123", plan: "standard", stripeCustomerId: "cus_1" },
    } as never);
    vi.mocked(stripe.subscriptions.list).mockResolvedValue({
      data: [{ status: "active", metadata: {} }],
    } as never);

    await reconcileSubscription();

    expect(updateUserBilling).toHaveBeenCalledWith("user_123", { plan: "free" });
  });
});
