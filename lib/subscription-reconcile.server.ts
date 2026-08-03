import { headers } from "next/headers";
import { auth, updateUserBilling } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import type { Plan } from "@/lib/subscription-constants";

// Cross-checks the cached plan against Stripe's live subscription state
// and corrects it if a webhook was ever missed. Safe to call on every
// pricing-page load — it's a read plus, at most, one field write.
export async function reconcileSubscription() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return;

  const { id: userId, plan, stripeCustomerId } = session.user;
  if (!stripeCustomerId) return;

  const subscriptions = await stripe.subscriptions.list({
    customer: stripeCustomerId,
    status: "all",
    limit: 1,
  });

  const subscription = subscriptions.data[0];
  const isActive =
    subscription?.status === "active" || subscription?.status === "trialing";

  const actualPlan: Plan = isActive
    ? ((subscription.metadata?.plan as Plan) ?? "free")
    : "free";

  if (actualPlan !== ((plan as Plan) ?? "free")) {
    await updateUserBilling(userId, { plan: actualPlan });
  }
}
