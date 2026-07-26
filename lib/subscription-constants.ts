export type Plan = "free" | "pro";

export const PLAN_LIMITS: Record<Plan, { maxBooks: number }> = {
  free: { maxBooks: Infinity },
  pro: { maxBooks: 50 },
};
