import Pricing from "@/components/home/Pricing";
import { reconcileSubscription } from "@/lib/subscription-reconcile.server";

export default async function PricingPage() {
  await reconcileSubscription();

  return <Pricing />;
}
