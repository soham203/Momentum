import { Link, Navigate } from "react-router-dom";
import { Flame, Target, LineChart } from "lucide-react";
import { useAuth } from "../context/AuthProvider";
import { PhoneShot } from "../components/PhoneShot";

const FEATURES = [
  {
    icon: Flame,
    title: "Build real streaks",
    body: "Daily habits count days in a row. Habits with a weekly target count weeks, so planned rest days never break a streak.",
  },
  {
    icon: LineChart,
    title: "See your consistency",
    body: "A trend line, a calendar and a page for every habit show whether you're actually improving.",
  },
  {
    icon: Target,
    title: "Track goals, not just tasks",
    body: "Link a goal to your habits and it tracks itself as you check them off.",
  },
];

export function LandingPage() {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl">
      <header className="flex items-center justify-between border-b border-hairline px-4 py-3 md:px-6 md:py-5">
        <h1 className="font-serif text-2xl tracking-tight text-ink">Momentum</h1>
        <nav className="flex items-center gap-4 text-sm md:gap-6">
          <Link to="/login" className="flex min-h-11 items-center text-ink-soft transition-colors hover:text-ink">
            Sign in
          </Link>
          <Link to="/signup" className="btn-primary min-h-11 px-4">
            Get started
          </Link>
        </nav>
      </header>

      <section className="grid grid-cols-1 border-b border-hairline lg:grid-cols-2">
        <div className="flex flex-col justify-center gap-6 px-4 py-8 md:p-8 lg:p-16">
          <span className="inline-flex w-fit items-center bg-accent px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-paper">
            A personal habit tracker
          </span>
          <h2 className="font-serif text-4xl leading-[1.05] text-ink md:text-5xl lg:text-6xl">
            Build habits that stick.
          </h2>
          <p className="max-w-md text-base text-ink-soft">
            Momentum is a quiet, distraction-free way to track daily habits, watch your
            consistency over time, and hold yourself to the goals that actually matter.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/signup"
              className="btn-primary px-6"
            >
              Start tracking — it's free
            </Link>
            <Link to="/login" className="flex min-h-11 items-center text-sm font-medium text-ink-soft hover:text-ink">
              Already have an account? Sign in →
            </Link>
          </div>
        </div>
        <PhoneShot
          photo="/landing/hero.jpg"
          screenshot="/landing/app-today.webp"
          alt="The Today screen: habits left to do, each with its streak and a check button"
        />
      </section>

      <section className="grid grid-cols-1 divide-y divide-hairline border-b border-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex flex-col gap-3 px-4 py-6 md:p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Icon size={20} />
            </div>
            <h3 className="font-serif text-xl text-ink">{title}</h3>
            <p className="text-sm text-ink-soft">{body}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 border-b border-hairline lg:grid-cols-2">
        <PhoneShot
          photo="/landing/secondary.jpg"
          screenshot="/landing/app-habit.webp"
          alt="A habit's own page, with its streaks and a calendar of completed days"
        />
        <div className="flex flex-col justify-center gap-4 px-4 py-8 md:p-8 lg:p-16">
          <h2 className="font-serif text-3xl leading-tight text-ink">
            Five minutes a day. That's the whole system.
          </h2>
          <p className="max-w-md text-sm text-ink-soft">
            Add a habit, check it off when you do it, and let Momentum do the rest —
            streaks, weekly trends, and a calendar view of exactly where you stood on any
            given day. No streak-freezes to buy, no social feed to scroll. Just your habits,
            tracked honestly.
          </p>
        </div>
      </section>

      <section className="flex flex-col items-center gap-4 bg-ink px-4 py-12 md:p-16 text-center text-paper">
        <h2 className="font-serif text-3xl">Ready to build some momentum?</h2>
        <p className="max-w-sm text-sm text-paper/70">
          Create a free account and check off your first habit today.
        </p>
        <Link
          to="/signup"
          className="btn-primary mt-2 px-6"
        >
          Get started
        </Link>
      </section>

      <footer className="px-6 py-6 text-xs text-ink-soft">
        <span>Momentum &middot; a personal habit tracker</span>
      </footer>
    </div>
  );
}
