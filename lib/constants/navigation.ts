import type { AdminRole } from "@/types";
import {
  Bell,
  Building2,
  CalendarDays,
  ChartColumnBig,
  LayoutDashboard,
  Settings,
  Users
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  roles: AdminRole[];
  icon: typeof LayoutDashboard;
}

export const navigation: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    roles: ["owner", "super_admin"],
    icon: LayoutDashboard
  },
  {
    href: "/venues",
    label: "Venues",
    roles: ["owner", "super_admin"],
    icon: Building2
  },
  {
    href: "/halls",
    label: "Halls",
    roles: ["owner", "super_admin"],
    icon: Building2
  },
  {
    href: "/bookings",
    label: "Bookings",
    roles: ["owner", "super_admin"],
    icon: CalendarDays
  },
  {
    href: "/calendar",
    label: "Calendar",
    roles: ["owner", "super_admin"],
    icon: CalendarDays
  },
  {
    href: "/reports",
    label: "Reports",
    roles: ["owner", "super_admin"],
    icon: ChartColumnBig
  },
  {
    href: "/notifications",
    label: "Notifications",
    roles: ["owner", "super_admin"],
    icon: Bell
  },
  {
    href: "/settings",
    label: "Settings",
    roles: ["owner", "super_admin"],
    icon: Settings
  },
  {
    href: "/admin/users",
    label: "Admin Users",
    roles: ["super_admin"],
    icon: Users
  }
];
