"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart, House, LayoutDashboard, LogOut, Menu, Plus, Search, ShieldCheck, ShoppingBag, Store, User, X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { buttonClass } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { HEADER_CATEGORIES } from "@/lib/categories";
import { cn } from "@/lib/utils";

const UTILITY_LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/contact", label: "Visit the thrift room" },
  { href: "/help", label: "Help" },
];

const SELL_HREF = "/seller/listings/new";
const iconButton =
  "relative flex h-11 w-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-ice hover:text-heading cursor-pointer";
const menuItem =
  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-ice cursor-pointer";

function Count({ value }: { value: number }) {
  if (!value) return null;
  return (
    <span key={value} className="pop absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
      {value}
    </span>
  );
}

function SearchForm({ className }: { className?: string }) {
  return (
    <form action="/marketplace" role="search" className={cn("flex gap-2", className)}>
      <div className="flex h-11 min-w-0 flex-1 items-center rounded-full border-2 border-heading bg-surface focus-within:border-accent">
        <Search className="ml-4 h-4 w-4 shrink-0 text-ink-muted" />
        <input
          type="search"
          name="q"
          aria-label="Search for anything"
          placeholder="Textbooks, calculators, cricket bats"
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-heading outline-none placeholder:text-ink-muted"
        />
        <select
          name="category"
          aria-label="Search in"
          defaultValue=""
          className="hidden h-full w-40 cursor-pointer rounded-r-full border-l border-line bg-surface px-3 text-sm text-ink outline-none lg:block"
        >
          <option value="">All categories</option>
          {HEADER_CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>
      <button type="submit" className={buttonClass("primary", "md", "px-8 max-md:hidden")}>Search</button>
    </form>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, isStaff, signOut } = useAuth();
  const { cart, wishlistIds } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAccountOpen(false);
      setMobileOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [accountOpen, mobileOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const closeMenus = () => {
    setAccountOpen(false);
    setMobileOpen(false);
  };
  const name = profile?.full_name || user?.email || "Account";

  const accountLinks = [
    { href: "/buyer", label: "Buying", Icon: LayoutDashboard },
    { href: "/seller", label: "Selling", Icon: Store },
    ...(isStaff ? [{ href: "/admin", label: "Admin", Icon: ShieldCheck }] : []),
    { href: "/buyer/settings", label: "Profile", Icon: User },
  ];

  const tabs = [
    { href: "/", label: "Home", Icon: House, active: pathname === "/" },
    { href: "/marketplace", label: "Browse", Icon: Search, active: isActive("/marketplace") || isActive("/product") || isActive("/categories") },
    { href: SELL_HREF, label: "Sell", Icon: Plus, active: isActive("/seller") },
    { href: "/buyer/wishlist", label: "Saved", Icon: Heart, active: isActive("/buyer/wishlist"), count: wishlistIds.length },
    {
      href: user ? "/buyer" : "/login",
      label: user ? "Account" : "Sign in",
      Icon: User,
      active: pathname.startsWith("/buyer") && !isActive("/buyer/wishlist") && !isActive("/buyer/cart"),
    },
  ];

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 bg-surface md:-top-9">
        <div className="hidden border-b border-line text-[13px] md:block">
          <div className="mx-auto flex h-9 max-w-7xl items-center gap-5 px-4 text-ink sm:px-6 lg:px-8">
            {user ? (
              <span className="truncate">Hi, {name.split(" ")[0]}</span>
            ) : (
              <span>
                <Link href="/login" className="font-medium text-accent underline">Sign in</Link> or{" "}
                <Link href="/register" className="font-medium text-accent underline">register</Link>
              </span>
            )}
            {UTILITY_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hover:underline">{l.label}</Link>
            ))}
            <Link href={SELL_HREF} className="ml-auto font-semibold hover:underline">Sell</Link>
            <Link href="/buyer/wishlist" className="hover:underline">
              Saved{wishlistIds.length ? ` (${wishlistIds.length})` : ""}
            </Link>
            <Link href="/buyer" className="hover:underline">My UPCYCLE</Link>
          </div>
        </div>

        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:gap-5 lg:px-8">
          <Link href="/" className="shrink-0 rounded-lg" aria-label="UPCYCLE home">
            <Logo variant="dark" size={34} />
          </Link>
          <SearchForm className="hidden flex-1 md:flex" />

          <div className="ml-auto flex items-center gap-0.5 md:ml-0">
            <ThemeToggle className="hidden h-11 w-11 sm:flex" />
            <Link href="/buyer/cart" aria-label={`Cart, ${cart.length} items`} className={iconButton}>
              <ShoppingBag className="h-5 w-5" />
              <Count value={cart.length} />
            </Link>

            {user ? (
              <div className="relative max-md:hidden" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-expanded={accountOpen}
                  aria-label="Account menu"
                  className={iconButton}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                    {name[0].toUpperCase()}
                  </span>
                </button>
                {accountOpen && (
                  <div className="menu-in absolute right-0 mt-2 w-60 rounded-xl border border-line bg-surface p-1.5 shadow-lg">
                    <div className="border-b border-line px-3 pt-1.5 pb-2.5">
                      <p className="truncate text-sm font-semibold text-heading">{name}</p>
                      <p className="truncate text-xs text-ink-muted">{user.email}</p>
                    </div>
                    <div className="py-1">
                      {accountLinks.map(({ href, label, Icon }) => (
                        <Link key={href} href={href} onClick={closeMenus} className={menuItem}>
                          <Icon className="h-4 w-4 text-accent" />
                          {label}
                        </Link>
                      ))}
                    </div>
                    <div className="border-t border-line pt-1">
                      <SignOutButton onDone={closeMenus} signOut={signOut} go={() => router.push("/")} />
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className={cn(iconButton, "md:hidden")}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <SearchForm className="px-4 pb-3 md:hidden" />

        <nav aria-label="Categories" className="hidden border-y border-line md:block">
          <ul className="no-scrollbar mx-auto flex h-10 max-w-7xl items-center justify-between gap-6 overflow-x-auto px-4 text-[13px] sm:px-6 lg:px-8">
            {[{ href: "/marketplace", label: "Everything" }, ...HEADER_CATEGORIES.slice(0, 10).map((c) => ({ href: `/categories/${c.slug}`, label: c.name }))].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={cn("whitespace-nowrap hover:text-accent hover:underline", isActive(l.href) ? "font-semibold text-accent" : "text-ink")}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {mobileOpen && (
          <div className="menu-in max-h-[calc(100dvh-8rem)] overflow-y-auto border-t border-line px-4 py-4 md:hidden">
            {[{ href: "/categories", label: "All categories" }, ...UTILITY_LINKS, { href: "/about", label: "About" }].map((item) => (
              <Link key={item.href} href={item.href} onClick={closeMenus} className={menuItem}>
                {item.label}
              </Link>
            ))}
            {user && (
              <div className="mt-2 border-t border-line pt-2">
                {accountLinks.map(({ href, label, Icon }) => (
                  <Link key={href} href={href} onClick={closeMenus} className={menuItem}>
                    <Icon className="h-4 w-4 text-accent" />
                    {label}
                  </Link>
                ))}
                <SignOutButton onDone={closeMenus} signOut={signOut} go={() => router.push("/")} />
              </div>
            )}
            <div className="mt-2 flex items-center justify-between border-t border-line pt-2 pl-3 text-sm font-medium sm:hidden">
              Light or dark mode
              <ThemeToggle className="h-11 w-11" />
            </div>
          </div>
        )}
      </header>
      <span id="content" tabIndex={-1} />

      {/* Phone tab bar: the five things people come here to do */}
      <nav
        aria-label="Quick links"
        className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {tabs.map(({ href, label, Icon, active, count }) => (
          <Link
            key={label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-[11px] font-semibold",
              active ? "text-accent" : "text-ink-muted"
            )}
          >
            <span className={cn("relative", label === "Sell" && "rounded-md bg-primary p-0.5 text-white")}>
              <Icon className="h-5 w-5" />
              {!!count && (
                <span key={count} className="pop absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}

function SignOutButton({ onDone, signOut, go }: { onDone: () => void; signOut: () => Promise<void>; go: () => void }) {
  return (
    <button
      type="button"
      onClick={async () => {
        onDone();
        await signOut();
        go();
      }}
      className={cn(menuItem, "text-danger hover:bg-danger-bg")}
    >
      <LogOut className="h-4 w-4" />
      Sign out
    </button>
  );
}
