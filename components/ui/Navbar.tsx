"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import logo from "@/app/assets/logo.png";

const navItems = [
  { label: "Library", href: "/library" },
  { label: "Add New", href: "/books/new" },
  { label: "About", href: "/about" },
];

const Navbar = () => {
  const pathname = usePathname();

  return (
    <header className="w-full fixed top-0 z-40 bg-warm-subtle border-b border-border">
      <div className="wrapper navbar-height flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src={logo}
            alt="BookTalk logo"
            width={48}
            height={48}
            className="object-contain"
          />
          <span className="font-serif text-lg font-medium text-foreground">
            BookTalk
          </span>
        </Link>

        <nav className="w-fit flex gap-7.5 items-center">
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
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
