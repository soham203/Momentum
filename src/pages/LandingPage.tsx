import { Link, Navigate } from "react-router-dom";
import { Flame, Target, LineChart } from "lucide-react";
import { useAuth } from "../context/AuthProvider";
import { ImageWithFallback } from "../components/ImageWithFallback";

const FEATURES = [
  {
    icon: Flame,
    title: "Build real streaks",
    body: "Check off habits daily and watch your streak count climb. Miss a day and see exactly where you stand — no guessing.",
  },
  {
    icon: LineChart,
    title: "See your consistency",
    body: "A 12-week trend line and a category breakdown show whether you're actually improving, not just doing.",
  },
  {
    icon: Target,
    title: "Track goals, not just tasks",
    body: "Set longer-term goals with deadlines and progress bars, separate from your daily habit checklist.",
  },
];

export function LandingPage() {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl">
      <header className="flex items-center justify-between border-b border-hairline px-6 py-5">
        <h1 className="font-serif text-2xl tracking-tight text-ink">Momentum</h1>
        <nav className="flex items-center gap-6 text-sm">
          <Link to="/login" className="text-ink-soft transition-colors hover:text-ink">
            Sign in
          </Link>
          <Link to="/signup" className="bg-accent px-4 py-2 font-medium text-paper transition-opacity hover:opacity-90">
            Get started
          </Link>
        </nav>
      </header>

      <section className="grid grid-cols-1 border-b border-hairline lg:grid-cols-2">
        <div className="flex flex-col justify-center gap-6 p-8 lg:p-16">
          <span className="inline-flex w-fit items-center bg-accent px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-paper">
            A personal habit tracker
          </span>
          <h2 className="font-serif text-5xl leading-[1.05] text-ink lg:text-6xl">
            Build habits that stick.
          </h2>
          <p className="max-w-md text-base text-ink-soft">
            Momentum is a quiet, distraction-free way to track daily habits, watch your
            consistency over time, and hold yourself to the goals that actually matter.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/signup"
              className="bg-accent px-6 py-3 text-sm font-medium text-paper transition-opacity hover:opacity-90"
            >
              Start tracking — it's free
            </Link>
            <Link to="/login" className="text-sm font-medium text-ink-soft hover:text-ink">
              Already have an account? Sign in →
            </Link>
          </div>
        </div>
        <ImageWithFallback
          src="/landing/hero.jpg"
          alt="A person starting their morning routine"
          className="h-80 w-full object-cover lg:h-105 lg:self-center lg:my-10 lg:rounded-[4rem]"
        />
      </section>

      <section className="grid grid-cols-1 divide-y divide-hairline border-b border-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex flex-col gap-3 p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Icon size={20} />
            </div>
            <h3 className="font-serif text-xl text-ink">{title}</h3>
            <p className="text-sm text-ink-soft">{body}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 border-b border-hairline lg:grid-cols-2">
        <ImageWithFallback
          src="/landing/secondary.jpg"
          alt="A journal and coffee on a desk"
          className="h-80 w-full object-cover lg:h-90 lg:self-center lg:my-10 lg:rounded-[4rem]"
        />
        <div className="flex flex-col justify-center gap-4 p-8 lg:p-16">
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

      <section className="flex flex-col items-center gap-4 bg-ink p-16 text-center text-paper">
        <h2 className="font-serif text-3xl">Ready to build some momentum?</h2>
        <p className="max-w-sm text-sm text-paper/70">
          Create a free account and check off your first habit today.
        </p>
        <Link
          to="/signup"
          className="mt-2 bg-accent px-6 py-3 text-sm font-medium text-paper transition-opacity hover:opacity-90"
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
