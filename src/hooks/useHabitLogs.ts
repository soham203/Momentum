import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthProvider";
import { playSound } from "../lib/sound";
import type { HabitLogRow } from "../data/types";

export function useHabitLogs() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["habit_logs", user?.id],
    queryFn: async (): Promise<HabitLogRow[]> => {
      const { data, error } = await supabase.from("habit_logs").select("*").eq("user_id", user!.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

interface ToggleInput {
  habitId: string;
  date: string;
  nextCompleted: boolean;
}

export function useToggleHabitLog() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["habit_logs", user?.id];

  return useMutation({
    mutationFn: async ({ habitId, date, nextCompleted }: ToggleInput) => {
      if (nextCompleted) {
        const { error } = await supabase
          .from("habit_logs")
          .upsert(
            { habit_id: habitId, user_id: user!.id, date, completed: true },
            { onConflict: "habit_id,date" }
          );
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("habit_logs")
          .delete()
          .eq("habit_id", habitId)
          .eq("date", date);
        if (error) throw error;
      }
    },
    onMutate: async ({ habitId, date, nextCompleted }) => {
      if (nextCompleted) playSound("check");
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<HabitLogRow[]>(queryKey) ?? [];

      const next = nextCompleted
        ? [
            ...previous.filter((l) => !(l.habit_id === habitId && l.date === date)),
            {
              id: `optimistic-${habitId}-${date}`,
              habit_id: habitId,
              user_id: user!.id,
              date,
              completed: true,
              created_at: new Date().toISOString(),
            },
          ]
        : previous.filter((l) => !(l.habit_id === habitId && l.date === date));

      queryClient.setQueryData(queryKey, next);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
