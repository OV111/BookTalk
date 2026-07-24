import type { Plan } from "@/lib/subscription-constants";

// No billing system yet — everyone is on the free plan for now.
export const getUserPlan = async (): Promise<Plan> => {
  return "free";
};
