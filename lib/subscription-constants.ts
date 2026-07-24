export type Plan = "free" | "pro";

export const PLAN_LIMITS: Record<Plan, { maxBooks: number }> = {
  free: { maxBooks: 3 },
  pro: { maxBooks: 50 },
};
