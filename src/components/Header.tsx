import { Search, Bell } from "lucide-react";

const NAV = ["Dashboard", "Habits", "Goals", "Insights", "Calendar"];

export function Header() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="border-b border-hairline">
      <div className="flex items-center justify-between px-6 py-3 text-xs text-ink-soft border-b border-hairline">
        <span>{today}</span>
        <span>Welcome back, Soham</span>
      </div>
      <div className="flex items-center justify-between px-6 py-5">
        <button className="text-ink-soft">
          <Search size={18} />
        </button>
        <h1 className="font-serif text-3xl tracking-tight text-ink">Momentum</h1>
        <button className="relative text-ink-soft">
          <Bell size={18} />
          <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-accent" />
        </button>
      </div>
      <nav className="flex items-center justify-center gap-8 border-t border-hairline py-3 text-sm">
        {NAV.map((item, i) => (
          <a
            key={item}
            href="#"
            className={
              i === 0
                ? "font-medium text-ink border-b-2 border-accent pb-1"
                : "text-ink-soft hover:text-ink transition-colors"
            }
          >
            {item}
          </a>
        ))}
      </nav>
    </header>
  );
}
