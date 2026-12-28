"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/components/providers/AuthProvider";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

/** Pages that work without an account (the cart and wishlist live on the device). */
const PUBLIC_PATHS = ["/buyer/cart", "/buyer/wishlist", "/buyer/payment-result", "/seller/deposit"];

export function DashboardShell({
  title,
  items,
  children,
}: {
  title: string;
  subtitle?: string;
  items: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loading, isStaff } = useAuth();

  // Longest match wins, so "List an item" doesn't also light up "My listings".
  const activeHref = items
    .filter((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  const areas = [
    { href: "/buyer", label: "Buying" },
    { href: "/seller", label: "Selling" },
    ...(isStaff || pathname.startsWith("/admin") ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  const isPublic = PUBLIC_PATHS.includes(pathname);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 content-start gap-x-10 gap-y-6 px-4 py-6 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:px-8 lg:py-10">
        <aside className="min-w-0 lg:sticky lg:top-32 lg:max-h-[calc(100vh-9rem)] lg:self-start lg:overflow-y-auto">
          <nav aria-label="Account areas" className="flex gap-1 rounded-lg bg-ice p-1">
            {areas.map((a) => (
              <Link
                key={a.href}
                href={a.href}
                aria-current={pathname.startsWith(a.href) ? "true" : undefined}
                className={cn(
                  "flex-1 rounded-md px-2 py-1.5 text-center text-sm font-semibold transition-colors",
                  pathname.startsWith(a.href) ? "bg-surface text-heading shadow-xs" : "text-ink-muted hover:text-heading"
                )}
              >
                {a.label}
              </Link>
            ))}
          </nav>
          <nav
            aria-label={title}
            className="no-scrollbar -mx-4 mt-3 flex gap-1 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-4 lg:flex-col lg:px-0"
          >
            {items.map((item) => {
              const active = item.href === activeHref;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors",
                    active ? "bg-powder text-heading" : "text-ink-muted hover:bg-ice hover:text-heading"
                  )}
                >
                  <span className={active ? "text-accent" : "text-muted-blue"}>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0">
          {user && !loading && !isStaff && pathname.startsWith("/admin") ? (
            <div className="rounded-xl border border-line bg-surface px-6 py-14 text-center">
              <h1 className="text-xl font-semibold text-heading">This area is for the UPCYCLE team</h1>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink-muted">Ask an owner to give your account access.</p>
            </div>
          ) : isPublic || user ? (
            children
          ) : loading ? (
            <div className="space-y-4" role="status" aria-label="Loading">
              <div className="h-9 w-56 animate-pulse rounded-lg bg-ice" />
              <div className="h-40 animate-pulse rounded-xl bg-ice" />
              <div className="h-40 animate-pulse rounded-xl bg-ice" />
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-surface px-6 py-14 text-center">
              <LogIn className="mx-auto h-7 w-7 text-accent" />
              <h1 className="mt-4 text-xl font-semibold text-heading">Sign in to continue</h1>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink-muted">
                {title === "Selling"
                  ? "You need an account to list items and get paid. We'll bring you straight back here."
                  : "This page is tied to your account. We'll bring you straight back here."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={buttonClass("primary")}>
                  Sign in
                </Link>
                <Link href="/register" className={buttonClass("outline")}>
                  Create an account
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
