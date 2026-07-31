import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getUserStats } from "@/lib/actions/stats.actions";
import StatsClient from "./StatsClient";

export default async function StatsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const result = await getUserStats();
  if (!result.success || !result.data) {
    return (
      <main className="min-h-[80vh] px-6 py-2 pt-4 max-w-7xl mx-auto md:mx-22.5 font-sans">
        <p className="text-sm text-muted-foreground">
          Couldn&apos;t load your stats right now. Please try again later.
        </p>
      </main>
    );
  }

  return <StatsClient stats={result.data} />;
}
