import { createContext, useContext, useState, type ReactNode } from "react";
import { AddEditHabitModal } from "../components/AddEditHabitModal";
import { AddEditGoalModal } from "../components/AddEditGoalModal";
import { playSound } from "../lib/sound";
import type { GoalRow, HabitWithStats } from "../data/types";

type ModalState =
  | { kind: "none" }
  | { kind: "habit"; habit: HabitWithStats | null }
  | { kind: "goal"; goal: GoalRow | null };

interface ModalContextValue {
  openAddHabitModal: () => void;
  openEditHabitModal: (habit: HabitWithStats) => void;
  openAddGoalModal: () => void;
  openEditGoalModal: (goal: GoalRow) => void;
}

const ModalContext = createContext<ModalContextValue | null>(null);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ModalState>({ kind: "none" });
  const close = () => setState({ kind: "none" });

  const value: ModalContextValue = {
    openAddHabitModal: () => {
      playSound("click");
      setState({ kind: "habit", habit: null });
    },
    openEditHabitModal: (habit) => {
      playSound("click");
      setState({ kind: "habit", habit });
    },
    openAddGoalModal: () => {
      playSound("click");
      setState({ kind: "goal", goal: null });
    },
    openEditGoalModal: (goal) => {
      playSound("click");
      setState({ kind: "goal", goal });
    },
  };

  return (
    <ModalContext.Provider value={value}>
      {children}
      {state.kind === "habit" && <AddEditHabitModal habit={state.habit} onClose={close} />}
      {state.kind === "goal" && <AddEditGoalModal goal={state.goal} onClose={close} />}
    </ModalContext.Provider>
  );
}

export function useModal(): ModalContextValue {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error("useModal must be used within ModalProvider");
  return ctx;
}
