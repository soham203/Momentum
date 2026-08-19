import { Header } from "./components/Header";
import { TodayHero } from "./components/TodayHero";
import { HabitGrid } from "./components/HabitGrid";
import { StreakLeaders } from "./components/StreakLeaders";
import { GoalsPanel } from "./components/GoalsPanel";
import { QuickAdd } from "./components/QuickAdd";
import { ConsistencyLineChart } from "./components/ConsistencyLineChart";
import { WeeklyBarChart } from "./components/WeeklyBarChart";
import { FloatingAddButton } from "./components/FloatingAddButton";

function App() {
  return (
    <div className="mx-auto min-h-screen max-w-7xl">
      <Header />
      <TodayHero />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col border-b border-hairline lg:border-r">
          <HabitGrid />
          <div className="grid grid-cols-1 sm:grid-cols-2">
            <WeeklyBarChart />
            <ConsistencyLineChart />
          </div>
        </div>
        <aside className="flex flex-col border-b border-hairline lg:border-b-0 lg:border-l-0">
          <StreakLeaders />
          <GoalsPanel />
          <QuickAdd />
        </aside>
      </div>

      <footer className="flex items-center justify-between px-6 py-6 text-xs text-ink-soft">
        <span>Momentum &middot; a personal habit tracker</span>
        <span>Prototype UI &middot; mock data</span>
      </footer>
      <FloatingAddButton />
    </div>
  );
}

export default App;
