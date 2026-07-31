"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import logo from "@/app/assets/bookified-logo-2x.png";
import { SignInButton, SignUpButton, Show, UserButton } from "@clerk/nextjs";

const navItems = [
  { label: "Library", href: "/library" },
  { label: "Add New", href: "/books/new" },
  { label: "Stats", href: "/stats" },
  { label: "Pricing", href: "/pricing" },
  // { label: "About", href: "/about" },
  // { label: "Get Started", href: "/get-started" },
];

const Navbar = () => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      style={{ backgroundColor: "#F9F3E9" }}
      className="w-full fixed top-0 z-40 bg-warm-subtle border-b border-border"
    >
      <div className="wrapper navbar-height flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src={logo}
            alt="BookTalk logo"
            width={40}
            height={40}
            style={{ width: "40px", height: "40px" }}
            className="object-contain"
          />
          <span className="font-semibold text-md text-gray-900">
            BookTalk
          </span>
        </Link>

        <nav className="hidden md:flex w-fit gap-7.5 items-center">
          {navItems.map(({ label, href }) => {
            const isActive =
              pathname === href || (href !== "/" && pathname.startsWith(href));

            return (
              <Link
                href={href}
                key={label}
                className={cn(
                  "nav-link-base",
                  isActive
                    ? "nav-link-active"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </Link>
            );
          })}
          <Show when="signed-out">
            <SignInButton>
              <button className="nav-link-base text-muted-foreground cursor-pointer hover:text-foreground">
                Get Started
              </button>
            </SignInButton>

            {/* <SignUpButton>
                <button className="nav-link-base text-muted-foreground cursor-pointer hover:text-foreground">
                  Sign up
                </button>
              </SignUpButton> */}
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>
        </nav>

        <div className="flex md:hidden items-center gap-3">
          <Show when="signed-in">
            <UserButton />
          </Show>
          <button
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
            className="p-2 -mr-2 text-gray-900"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-border bg-warm-subtle">
          <div className="wrapper flex flex-col py-3">
            {navItems.map(({ label, href }) => {
              const isActive =
                pathname === href ||
                (href !== "/" && pathname.startsWith(href));

              return (
                <Link
                  href={href}
                  key={label}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "nav-link-base py-2",
                    isActive
                      ? "nav-link-active"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {label}
                </Link>
              );
            })}
            <Show when="signed-out">
              <SignInButton>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="nav-link-base py-2 text-left text-muted-foreground cursor-pointer hover:text-foreground"
                >
                  Get Started
                </button>
              </SignInButton>
            </Show>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
