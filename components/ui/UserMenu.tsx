"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";

export default function UserMenu() {
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  if (isPending) return null;

  if (!session) {
    return (
      <a
        href="/sign-in"
        className="nav-link-base text-muted-foreground cursor-pointer hover:text-foreground"
      >
        Get Started
      </a>
    );
  }

  const initial = (session.user.name || session.user.email || "?")
    .charAt(0)
    .toUpperCase();

  const handleSignOut = async () => {
    await authClient.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        className="size-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium"
      >
        {initial}
      </button>
      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-44 rounded-lg border border-border bg-background shadow-lg z-50 py-1">
            <div className="px-3 py-2 text-xs text-muted-foreground truncate border-b border-border">
              {session.user.email}
            </div>
            <button
              onClick={handleSignOut}
              className="w-full text-left px-3 py-2 text-sm hover:bg-muted"
            >
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
