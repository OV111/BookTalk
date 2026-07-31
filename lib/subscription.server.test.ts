import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn(),
}));

import { auth } from "@clerk/nextjs/server";
import { getUserPlan } from "./subscription.server";

describe("getUserPlan", () => {
  beforeEach(() => vi.clearAllMocks());

  it("defaults to free when there are no session claims", async () => {
    vi.mocked(auth).mockResolvedValue({ sessionClaims: undefined } as never);

    expect(await getUserPlan()).toBe("free");
  });

  it("defaults to free when publicMetadata has no plan", async () => {
    vi.mocked(auth).mockResolvedValue({
      sessionClaims: { publicMetadata: {} },
    } as never);

    expect(await getUserPlan()).toBe("free");
  });

  it("defaults to free for an unrecognized plan value", async () => {
    vi.mocked(auth).mockResolvedValue({
      sessionClaims: { publicMetadata: { plan: "enterprise" } },
    } as never);

    expect(await getUserPlan()).toBe("free");
  });

  it("returns standard when set", async () => {
    vi.mocked(auth).mockResolvedValue({
      sessionClaims: { publicMetadata: { plan: "standard" } },
    } as never);

    expect(await getUserPlan()).toBe("standard");
  });

  it("returns pro when set", async () => {
    vi.mocked(auth).mockResolvedValue({
      sessionClaims: { publicMetadata: { plan: "pro" } },
    } as never);

    expect(await getUserPlan()).toBe("pro");
  });
});
