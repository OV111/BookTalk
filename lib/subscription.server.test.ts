import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));

import { auth } from "@/lib/auth";
import { getUserPlan } from "./subscription.server";

describe("getUserPlan", () => {
  beforeEach(() => vi.clearAllMocks());

  it("defaults to free when there is no session", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null as never);

    expect(await getUserPlan()).toBe("free");
  });

  it("defaults to free when the user has no plan field", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: {},
    } as never);

    expect(await getUserPlan()).toBe("free");
  });

  it("defaults to free for an unrecognized plan value", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { plan: "enterprise" },
    } as never);

    expect(await getUserPlan()).toBe("free");
  });

  it("returns standard when set", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { plan: "standard" },
    } as never);

    expect(await getUserPlan()).toBe("standard");
  });

  it("returns pro when set", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { plan: "pro" },
    } as never);

    expect(await getUserPlan()).toBe("pro");
  });
});
