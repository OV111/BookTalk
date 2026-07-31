import Stripe from "stripe";

export function requireStripeSecretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set. Add it to your environment before using Stripe features.",
    );
  }
  return key;
}

export const stripe = new Stripe(requireStripeSecretKey(), {
  apiVersion: "2026-07-29.dahlia",
});
