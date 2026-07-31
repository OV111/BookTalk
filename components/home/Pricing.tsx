"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PLAN_DISPLAY, type Plan } from "@/lib/subscription-constants";

const plans = Object.values(PLAN_DISPLAY);

export default function Pricing() {
  const [loadingPlan, setLoadingPlan] = useState<Plan | null>(null);

  const handleSelect = async (planId: Plan) => {
    if (planId === "free") return;

    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });

      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error ?? "Checkout failed");
      }

      const { url } = await res.json();
      window.location.assign(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
      setLoadingPlan(null);
    }
  };

  const handleManageBilling = async () => {
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });

      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error ?? "Could not open billing portal");
      }

      const { url } = await res.json();
      window.location.assign(url);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not open billing portal",
      );
    }
  };

  return (
    <section className="wrapper py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
          Choose your plan
        </h1>
        <p className="text-muted-foreground">
          Simple pricing that grows with your library.
        </p>
        <Button variant="link" onClick={handleManageBilling}>
          Manage billing
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((plan) => (
          <div
            key={plan.plan}
            className={cn(
              "rounded-xl border p-6 flex flex-col shadow-sm",
              plan.highlighted
                ? "border-primary shadow-md relative"
                : "border-border",
            )}
          >
            {plan.highlighted && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                Most popular
              </span>
            )}
            
            <h2 className="text-xl font-bold text-gray-900">
              {plan.name}
            </h2>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              {plan.description}
            </p>

            <div className="mb-6">
              <span className="text-3xl font-bold text-gray-900">
                ${plan.priceUsd}
              </span>
              <span className="text-muted-foreground text-sm">/month</span>
            </div>

            <ul className="flex flex-col gap-2 mb-6 flex-1">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 text-sm text-gray-700"
                >
                  <Check className="size-4 text-primary mt-0.5 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <Button
              variant={plan.highlighted ? "default" : "outline"}
              className="cursor-pointer w-full"
              disabled={plan.plan === "free" || loadingPlan === plan.plan}
              onClick={() => handleSelect(plan.plan)}
            >
              {plan.plan === "free"
                ? "Current plan"
                : loadingPlan === plan.plan
                  ? "Redirecting..."
                  : `Get ${plan.name}`}
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
