import { auth, clerkClient } from "@clerk/nextjs/server";
import { stripe } from "@/lib/stripe";
import type { Plan } from "@/lib/subscription-constants";

// Cross-checks Clerk's cached plan against Stripe's live subscription state
// and corrects it if a webhook was ever missed. Safe to call on every
// pricing-page load — it's a read plus, at most, one metadata write.
export async function reconcileSubscription() {
  const { userId, sessionClaims } = await auth();
  if (!userId) return;

  const metadata = sessionClaims?.publicMetadata as
    | { plan?: Plan; stripeCustomerId?: string }
    | undefined;

  const customerId = metadata?.stripeCustomerId;
  if (!customerId) return;

  const subscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: "all",
    limit: 1,
  });

  const subscription = subscriptions.data[0];
  const isActive =
    subscription?.status === "active" || subscription?.status === "trialing";

  const actualPlan: Plan = isActive
    ? ((subscription.metadata?.plan as Plan) ?? "free")
    : "free";

  if (actualPlan !== (metadata?.plan ?? "free")) {
    const client = await clerkClient();
    await client.users.updateUserMetadata(userId, {
      publicMetadata: { plan: actualPlan },
    });
  }
}
