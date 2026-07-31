import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default async function PaymentFailedBanner() {
  const { userId, sessionClaims } = await auth();
  if (!userId) return null;

  const paymentFailed = (
    sessionClaims?.publicMetadata as { paymentFailed?: boolean } | undefined
  )?.paymentFailed;

  if (!paymentFailed) return null;

  return (
    <div className="fixed top-12 inset-x-0 z-30 w-full bg-red-50 border-b border-red-200 text-red-800 text-sm">
      <div className="wrapper py-2 flex items-center justify-center gap-2">
        <AlertTriangle size={16} />
        <span>
          Your last payment failed. Please update your billing details to
          keep your plan active.
        </span>
        <Link href="/pricing" className="font-medium underline">
          Manage billing
        </Link>
      </div>
    </div>
  );
}
