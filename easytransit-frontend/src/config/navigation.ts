export interface NavItem {
  href: string;
  label: string;
  icon: "dashboard" | "users" | "settings" | "profile" | "documents" | "availability" | "route";
  /** Match the href exactly (used for dashboard roots). */
  exact?: boolean;
}

export const DRIVER_NAV: NavItem[] = [
  { href: "/driver", label: "Dashboard", icon: "dashboard", exact: true },
  { href: "/driver/profile", label: "Profile and vehicle", icon: "profile" },
  { href: "/driver/documents", label: "Documents", icon: "documents" },
  { href: "/driver/availability", label: "Availability", icon: "availability" },
  { href: "/driver/journeys/new", label: "Create journey", icon: "route" },
];

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard", exact: true },
  { href: "/admin/drivers", label: "Driver verification", icon: "users" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];
