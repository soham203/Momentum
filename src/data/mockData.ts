import type { Habit, Goal, DayLog } from "./types";

export const habits: Habit[] = [
  {
    id: "h1",
    name: "Morning Run",
    category: "Health",
    icon: "Footprints",
    streak: 12,
    targetPerWeek: 5,
    week: [true, true, false, true, true, true, false],
    color: "accent",
  },
  {
    id: "h2",
    name: "Read 20 Pages",
    category: "Mind",
    icon: "BookOpen",
    streak: 27,
    targetPerWeek: 7,
    week: [true, true, true, true, true, true, false],
    color: "good",
  },
  {
    id: "h3",
    name: "Deep Work Block",
    category: "Work",
    icon: "Target",
    streak: 5,
    targetPerWeek: 5,
    week: [true, false, true, true, true, false, false],
    color: "ink",
  },
  {
    id: "h4",
    name: "Meditate",
    category: "Mind",
    icon: "Sparkles",
    streak: 3,
    targetPerWeek: 7,
    week: [false, true, true, false, true, false, false],
    color: "good",
  },
  {
    id: "h5",
    name: "Journal",
    category: "Creative",
    icon: "PenLine",
    streak: 8,
    targetPerWeek: 4,
    week: [true, false, true, false, true, false, false],
    color: "accent",
  },
  {
    id: "h6",
    name: "No Sugar",
    category: "Health",
    icon: "Apple",
    streak: 0,
    targetPerWeek: 6,
    week: [true, true, false, false, false, false, false],
    color: "ink",
  },
  {
    id: "h7",
    name: "Tidy Desk",
    category: "Home",
    icon: "Home",
    streak: 15,
    targetPerWeek: 7,
    week: [true, true, true, true, true, true, false],
    color: "good",
  },
  {
    id: "h8",
    name: "Practice Guitar",
    category: "Creative",
    icon: "Music",
    streak: 2,
    targetPerWeek: 3,
    week: [false, false, true, false, true, false, false],
    color: "accent",
  },
];

export const goals: Goal[] = [
  {
    id: "g1",
    title: "Run a half marathon",
    category: "Health",
    progress: 62,
    deadline: "Oct 12",
  },
  {
    id: "g2",
    title: "Finish 12 books this year",
    category: "Mind",
    progress: 75,
    deadline: "Dec 31",
  },
  {
    id: "g3",
    title: "Ship side project",
    category: "Work",
    progress: 40,
    deadline: "Sep 30",
  },
  {
    id: "g4",
    title: "Meditate 100 sessions",
    category: "Mind",
    progress: 18,
    deadline: "Nov 1",
  },
];

// 12-week consistency trend, completion rate 0-100
export const consistencyTrend: { week: string; rate: number }[] = [
  { week: "Wk 1", rate: 38 },
  { week: "Wk 2", rate: 45 },
  { week: "Wk 3", rate: 41 },
  { week: "Wk 4", rate: 52 },
  { week: "Wk 5", rate: 58 },
  { week: "Wk 6", rate: 55 },
  { week: "Wk 7", rate: 63 },
  { week: "Wk 8", rate: 70 },
  { week: "Wk 9", rate: 66 },
  { week: "Wk 10", rate: 74 },
  { week: "Wk 11", rate: 80 },
  { week: "Wk 12", rate: 88 },
];

export const weekLog: DayLog[] = [
  { date: "Mon", completed: 6, total: 8 },
  { date: "Tue", completed: 5, total: 8 },
  { date: "Wed", completed: 7, total: 8 },
  { date: "Thu", completed: 5, total: 8 },
  { date: "Fri", completed: 8, total: 8 },
  { date: "Sat", completed: 4, total: 8 },
  { date: "Sun", completed: 1, total: 8 },
];

export const todayStats = {
  completed: habits.filter((h) => h.week[4]).length,
  total: habits.length,
  bestStreak: Math.max(...habits.map((h) => h.streak)),
  activeGoals: goals.length,
};
