import { auth } from "@clerk/nextjs/server";
import type { Plan } from "@/lib/subscription-constants";

export const getUserPlan = async (): Promise<Plan> => {
  const { sessionClaims } = await auth();
  const plan = (sessionClaims?.publicMetadata as { plan?: Plan } | undefined)
    ?.plan;

  return plan === "standard" || plan === "pro" ? plan : "free";
};
