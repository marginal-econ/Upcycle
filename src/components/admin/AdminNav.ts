import React from "react";
import {
  LayoutDashboard,
  ClipboardCheck,
  Boxes,
  ShoppingCart,
  CreditCard,
  Percent,
  Landmark,
  WalletCards,
  FolderTree,
  ShieldAlert,
  AlertTriangle,
  Settings,
  FileText,
} from "lucide-react";
import type { NavItem } from "@/components/layout/DashboardShell";

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", icon: React.createElement(LayoutDashboard, { className: "h-4 w-4" }) },
  { href: "/admin/verification", label: "Rate items", icon: React.createElement(ClipboardCheck, { className: "h-4 w-4" }) },
  { href: "/admin/inventory", label: "Inventory", icon: React.createElement(Boxes, { className: "h-4 w-4" }) },
  { href: "/admin/orders", label: "Orders", icon: React.createElement(ShoppingCart, { className: "h-4 w-4" }) },
  { href: "/admin/pos", label: "Physical POS", icon: React.createElement(CreditCard, { className: "h-4 w-4" }) },
  { href: "/admin/commissions", label: "Commissions", icon: React.createElement(Percent, { className: "h-4 w-4" }) },
  { href: "/admin/settlements", label: "Settlements", icon: React.createElement(Landmark, { className: "h-4 w-4" }) },
  { href: "/admin/cash-reconciliation", label: "Cash Recon", icon: React.createElement(WalletCards, { className: "h-4 w-4" }) },
  { href: "/admin/categories", label: "Categories", icon: React.createElement(FolderTree, { className: "h-4 w-4" }) },
  { href: "/admin/prohibited", label: "Prohibited", icon: React.createElement(ShieldAlert, { className: "h-4 w-4" }) },
  { href: "/admin/disputes", label: "Disputes", icon: React.createElement(AlertTriangle, { className: "h-4 w-4" }) },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: React.createElement(FileText, { className: "h-4 w-4" }) },
  { href: "/admin/settings", label: "Settings", icon: React.createElement(Settings, { className: "h-4 w-4" }) },
];
