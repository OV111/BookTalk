import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { Plan } from "@/lib/subscription-constants";

export const getUserPlan = async (): Promise<Plan> => {
  const session = await auth.api.getSession({ headers: await headers() });
  const plan = session?.user?.plan;

  return plan === "standard" || plan === "pro" ? plan : "free";
};
