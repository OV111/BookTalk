import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { PLAN_PRICE_ENV, type Plan } from "@/lib/subscription-constants";

export async function POST(req: Request) {
  const authSession = await auth.api.getSession({ headers: req.headers });
  const userId = authSession?.user?.id;
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { plan } = (await req.json()) as { plan: Plan };
  if (plan !== "standard" && plan !== "pro") {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  const priceId = process.env[PLAN_PRICE_ENV[plan]]!;
  if (!priceId) {
    return NextResponse.json(
      { error: `Missing ${PLAN_PRICE_ENV[plan]} env var` },
      { status: 500 },
    );
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/library?upgraded=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
    client_reference_id: userId,
    metadata: { plan },
    subscription_data: {
      metadata: { userId, plan },
    },
  });
  return NextResponse.json({ url: session.url });
}
