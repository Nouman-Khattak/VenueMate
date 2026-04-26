import { ADMIN_ROLES, type AdminRole } from "@/types";
import {
  Bell,
  Building2,
  CalendarDays,
  ChartColumnBig,
  CreditCard,
  LayoutDashboard,
  MessageSquareText,
  Sparkles,
  Receipt,
  Settings,
  Users,
  Utensils
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

export interface WorkspaceTheme {
  badge: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  sidebarTone: string;
  activeItem: string;
  activeItemText: string;
  activeIcon: string;
  accentText: string;
  pill: string;
}

export const ownerNavigation: NavItem[] = [
  {
    href: "/subscription",
    label: "Subscription",
    icon: CreditCard
  },
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard
  },
  {
    href: "/venues",
    label: "Venues",
    icon: Building2
  },
  {
    href: "/halls",
    label: "Halls",
    icon: Building2
  },
  {
    href: "/bookings",
    label: "Bookings",
    icon: CalendarDays
  },
  {
    href: "/messages",
    label: "Messages",
    icon: MessageSquareText
  },
  {
    href: "/invoices",
    label: "Invoices",
    icon: Receipt
  },
  {
    href: "/calendar",
    label: "Calendar",
    icon: CalendarDays
  },
  {
    href: "/reports",
    label: "Reports",
    icon: ChartColumnBig
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: Bell
  },
  {
    href: "/menu",
    label: "Menu Management",
    icon: Utensils
  },
  {
    href: "/decor",
    label: "Decor Management",
    icon: Sparkles
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings
  }
];

export const superAdminNavigation: NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutDashboard
  },
  {
    href: "/admin/subscriptions",
    label: "Plans & Billing",
    icon: CreditCard
  },
  {
    href: "/admin/users",
    label: "Owner Accounts",
    icon: Users
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings
  }
];

export const workspaceThemes: Record<AdminRole, WorkspaceTheme> = {
  [ADMIN_ROLES.OWNER]: {
    badge: "Elite System Active",
    eyebrow: "Owner operations",
    title: "Management Suite",
    subtitle: "Venues, bookings, menus, and revenue operations stay with each hall owner.",
    sidebarTone: "bg-secondary/10 border-secondary/20 text-secondary",
    activeItem: "bg-secondary shadow-lg shadow-secondary/20",
    activeItemText: "text-primary",
    activeIcon: "text-primary scale-110",
    accentText: "text-secondary",
    pill: "bg-secondary/10 border-secondary/20 text-secondary"
  },
  [ADMIN_ROLES.SUPER_ADMIN]: {
    badge: "Platform Command",
    eyebrow: "Super admin",
    title: "Control Deck",
    subtitle: "Provision owners, monitor account health, and keep platform governance separated from venue operations.",
    sidebarTone: "bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-300",
    activeItem: "bg-sky-500 shadow-lg shadow-sky-500/20",
    activeItemText: "text-slate-950",
    activeIcon: "text-slate-950 scale-110",
    accentText: "text-sky-600 dark:text-sky-300",
    pill: "bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-300"
  }
};

export function getNavigationForRole(role: AdminRole): NavItem[] {
  return role === ADMIN_ROLES.SUPER_ADMIN ? superAdminNavigation : ownerNavigation;
}
