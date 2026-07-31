import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn(),
  clerkClient: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  stripe: { subscriptions: { list: vi.fn() } },
}));

import { auth, clerkClient } from "@clerk/nextjs/server";
import { stripe } from "@/lib/stripe";
import { reconcileSubscription } from "./subscription-reconcile.server";

describe("reconcileSubscription", () => {
  beforeEach(() => vi.clearAllMocks());

  it("does nothing when there is no signed-in user", async () => {
    vi.mocked(auth).mockResolvedValue({ userId: null } as never);

    await reconcileSubscription();

    expect(stripe.subscriptions.list).not.toHaveBeenCalled();
  });

  it("does nothing when the user has no stripeCustomerId on record", async () => {
    vi.mocked(auth).mockResolvedValue({
      userId: "user_123",
      sessionClaims: { publicMetadata: {} },
    } as never);

    await reconcileSubscription();

    expect(stripe.subscriptions.list).not.toHaveBeenCalled();
  });

  it("leaves the plan alone when it already matches Stripe's active subscription", async () => {
    vi.mocked(auth).mockResolvedValue({
      userId: "user_123",
      sessionClaims: {
        publicMetadata: { plan: "standard", stripeCustomerId: "cus_1" },
      },
    } as never);
    vi.mocked(stripe.subscriptions.list).mockResolvedValue({
      data: [{ status: "active", metadata: { plan: "standard" } }],
    } as never);

    await reconcileSubscription();

    expect(clerkClient).not.toHaveBeenCalled();
  });

  it("downgrades to free when the subscription is no longer active", async () => {
    vi.mocked(auth).mockResolvedValue({
      userId: "user_123",
      sessionClaims: {
        publicMetadata: { plan: "standard", stripeCustomerId: "cus_1" },
      },
    } as never);
    vi.mocked(stripe.subscriptions.list).mockResolvedValue({
      data: [{ status: "canceled", metadata: { plan: "standard" } }],
    } as never);
    const updateUserMetadata = vi.fn();
    vi.mocked(clerkClient).mockResolvedValue({
      users: { updateUserMetadata },
    } as never);

    await reconcileSubscription();

    expect(updateUserMetadata).toHaveBeenCalledWith("user_123", {
      publicMetadata: { plan: "free" },
    });
  });

  it("upgrades the cached plan when Stripe shows an active subscription Clerk missed", async () => {
    vi.mocked(auth).mockResolvedValue({
      userId: "user_123",
      sessionClaims: {
        publicMetadata: { plan: "free", stripeCustomerId: "cus_1" },
      },
    } as never);
    vi.mocked(stripe.subscriptions.list).mockResolvedValue({
      data: [{ status: "trialing", metadata: { plan: "pro" } }],
    } as never);
    const updateUserMetadata = vi.fn();
    vi.mocked(clerkClient).mockResolvedValue({
      users: { updateUserMetadata },
    } as never);

    await reconcileSubscription();

    expect(updateUserMetadata).toHaveBeenCalledWith("user_123", {
      publicMetadata: { plan: "pro" },
    });
  });

  it("treats a subscription with no plan metadata as free", async () => {
    vi.mocked(auth).mockResolvedValue({
      userId: "user_123",
      sessionClaims: {
        publicMetadata: { plan: "standard", stripeCustomerId: "cus_1" },
      },
    } as never);
    vi.mocked(stripe.subscriptions.list).mockResolvedValue({
      data: [{ status: "active", metadata: {} }],
    } as never);
    const updateUserMetadata = vi.fn();
    vi.mocked(clerkClient).mockResolvedValue({
      users: { updateUserMetadata },
    } as never);

    await reconcileSubscription();

    expect(updateUserMetadata).toHaveBeenCalledWith("user_123", {
      publicMetadata: { plan: "free" },
    });
  });
});
