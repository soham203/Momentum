import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthProvider";
import { playSound } from "../lib/sound";
import type { HabitLogRow } from "../data/types";

const PAGE_SIZE = 1000;

/** Supabase caps each response (1,000 rows by default), so read until we have them all. */
async function fetchAllLogs(userId: string): Promise<HabitLogRow[]> {
  const rows: HabitLogRow[] = [];
  for (;;) {
    const { data, error, count } = await supabase
      .from("habit_logs")
      .select("*", { count: "exact" })
      .eq("user_id", userId)
      .order("date")
      .order("id")
      .range(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length === 0 || rows.length >= (count ?? 0)) return rows;
  }
}

export function useHabitLogs() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["habit_logs", user?.id],
    queryFn: () => fetchAllLogs(user!.id),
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
  const mutationKey = ["toggle_habit_log"];

  function applyToCache({ habitId, date, nextCompleted }: ToggleInput) {
    queryClient.setQueryData<HabitLogRow[]>(queryKey, (logs = []) => {
      const others = logs.filter((l) => !(l.habit_id === habitId && l.date === date));
      if (!nextCompleted) return others;
      return [
        ...others,
        {
          id: `optimistic-${habitId}-${date}`,
          habit_id: habitId,
          user_id: user!.id,
          date,
          completed: true,
          created_at: new Date().toISOString(),
        },
      ];
    });
  }

  return useMutation({
    mutationKey,
    meta: { errorMessage: "Couldn't save that check-off. Check your connection and try again." },
    mutationFn: async ({ habitId, date, nextCompleted }: ToggleInput) => {
      const { error } = nextCompleted
        ? await supabase
            .from("habit_logs")
            .upsert({ habit_id: habitId, user_id: user!.id, date, completed: true }, { onConflict: "habit_id,date" })
        : await supabase.from("habit_logs").delete().eq("habit_id", habitId).eq("date", date);
      if (error) throw error;
    },
    onMutate: async (input) => {
      if (input.nextCompleted) {
        playSound("check");
        navigator.vibrate?.(15); // not available on iPhones
      }
      await queryClient.cancelQueries({ queryKey });
      applyToCache(input);
    },
    // Undo only this toggle, so other check-offs still in flight are kept.
    onError: (_err, input) => applyToCache({ ...input, nextCompleted: !input.nextCompleted }),
    // Refetch once the last of a quick run of toggles lands; earlier refetches
    // would briefly overwrite the ones still saving.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey }) === 1) return queryClient.invalidateQueries({ queryKey });
    },
  });
}
