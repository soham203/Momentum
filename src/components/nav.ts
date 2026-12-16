import { CalendarCheck, LineChart, ListChecks, Target, type LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Another route that belongs to this section */
  also?: string;
}

export const NAV: NavItem[] = [
  { label: "Today", to: "/dashboard", icon: CalendarCheck },
  { label: "Habits", to: "/habits", icon: ListChecks },
  { label: "Goals", to: "/goals", icon: Target },
  { label: "Insights", to: "/insights", icon: LineChart, also: "/calendar" },
];

export function isCurrent({ to, also }: NavItem, pathname: string): boolean {
  return pathname === to || pathname === also || pathname.startsWith(`${to}/`);
}
