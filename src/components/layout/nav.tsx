import React from "react";
import {
  Bell, Clock, Heart, Landmark, LayoutDashboard, MapPin, Package, PlusCircle, Receipt, Settings, ShoppingBag, Wallet,
} from "lucide-react";
import type { NavItem } from "@/components/layout/DashboardShell";

const icon = "h-4 w-4";

export const BUYER_NAV: NavItem[] = [
  { href: "/buyer", label: "Overview", icon: <LayoutDashboard className={icon} /> },
  { href: "/buyer/cart", label: "Cart", icon: <ShoppingBag className={icon} /> },
  { href: "/buyer/wishlist", label: "Saved items", icon: <Heart className={icon} /> },
  { href: "/buyer/reservations", label: "Reservations", icon: <Clock className={icon} /> },
  { href: "/buyer/purchases", label: "Purchases", icon: <Receipt className={icon} /> },
  { href: "/buyer/notifications", label: "Notifications", icon: <Bell className={icon} /> },
  { href: "/buyer/settings", label: "Profile", icon: <Settings className={icon} /> },
];

export const SELLER_NAV: NavItem[] = [
  { href: "/seller", label: "Overview", icon: <LayoutDashboard className={icon} /> },
  { href: "/seller/listings/new", label: "List an item", icon: <PlusCircle className={icon} /> },
  { href: "/seller/listings", label: "My listings", icon: <Package className={icon} /> },
  { href: "/seller/deposit", label: "Drop-off guide", icon: <MapPin className={icon} /> },
  { href: "/seller/earnings", label: "Earnings", icon: <Wallet className={icon} /> },
  { href: "/seller/settlements", label: "Payouts", icon: <Landmark className={icon} /> },
];
