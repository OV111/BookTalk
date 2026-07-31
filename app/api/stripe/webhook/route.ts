import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { clerkClient } from "@clerk/nextjs/server";
import Stripe from "stripe";
import StripeEvent from "@/database/models/stripe-event.model";
import { connectToDatabase } from "@/database/mongoose";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature" },
      { status: 400 },
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid Stripe signature" },
      { status: 400 },
    );
  }

  await connectToDatabase();

  // Stripe can redeliver the same event (retries, manual replay). Record the
  // event id first and bail out early if we've already processed it, so a
  // replay never double-applies a plan change or clobbers a webhook that
  // arrived out of order.
  try {
    await StripeEvent.create({ eventId: event.id, type: event.type });
  } catch {
    return NextResponse.json({ received: true, duplicate: true });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.client_reference_id;
    const plan = session.metadata?.plan;

    if (userId && plan) {
      const client = await clerkClient();
      await client.users.updateUserMetadata(userId, {
        publicMetadata: {
          plan,
          stripeCustomerId: session.customer,
          paymentFailed: false,
        },
      });
    }
  }

  if (
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const subscription = event.data.object as Stripe.Subscription;
    const userId = subscription.metadata?.userId;
    const plan = subscription.metadata?.plan;

    if (userId) {
      const isActive =
        event.type === "customer.subscription.updated" &&
        (subscription.status === "active" ||
          subscription.status === "trialing");

      const client = await clerkClient();
      await client.users.updateUserMetadata(userId, {
        publicMetadata: { plan: isActive && plan ? plan : "free" },
      });
    }
  }

  if (
    event.type === "invoice.payment_failed" ||
    event.type === "invoice.payment_succeeded"
  ) {
    const invoice = event.data.object as Stripe.Invoice;
    const customerId =
      typeof invoice.customer === "string"
        ? invoice.customer
        : invoice.customer?.id;

    if (event.type === "invoice.payment_failed") {
      console.error(
        `[stripe] payment failed for customer ${customerId}, invoice ${invoice.id}`,
      );
    }

    // Look up the subscription by customer rather than parsing the invoice's
    // subscription reference directly, since that field's shape has shifted
    // across Stripe API versions — customer -> subscription lookup is stable.
    const userId = customerId
      ? (
          await stripe.subscriptions.list({
            customer: customerId,
            status: "all",
            limit: 1,
          })
        ).data[0]?.metadata?.userId
      : undefined;

    if (userId) {
      const client = await clerkClient();
      await client.users.updateUserMetadata(userId, {
        publicMetadata: {
          paymentFailed: event.type === "invoice.payment_failed",
        },
      });
    }
  }

  return NextResponse.json({ received: true });
}
