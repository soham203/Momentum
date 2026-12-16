import { NavLink } from "react-router-dom";

const TABS = [
  { label: "Overview", to: "/insights" },
  { label: "Calendar", to: "/calendar" },
];

export function InsightsTabs() {
  return (
    <nav aria-label="Insights" className="flex gap-6 border-b border-hairline px-4 text-sm md:px-6">
      {TABS.map(({ label, to }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex min-h-12 items-center border-b-2 ${
              isActive ? "border-accent font-medium text-ink" : "border-transparent text-ink-soft hover:text-ink"
            }`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
