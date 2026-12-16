import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthProvider";
import type { HabitCategory, HabitColor, HabitRow } from "../data/types";

export interface NewHabitInput {
  name: string;
  category: HabitCategory;
  icon: string;
  color: HabitColor;
  target_per_week: number;
}

/** Sorted here, not in the query, so the app still works before the `position` column is added. */
function inCustomOrder(habits: HabitRow[]): HabitRow[] {
  return [...habits].sort(
    (a, b) => (a.position ?? Infinity) - (b.position ?? Infinity) || a.created_at.localeCompare(b.created_at)
  );
}

function useHabitsQuery<T>(select: (habits: HabitRow[]) => T) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["habits", user?.id],
    queryFn: async (): Promise<HabitRow[]> => {
      const { data, error } = await supabase.from("habits").select("*").eq("user_id", user!.id);
      if (error) throw error;
      return inCustomOrder(data);
    },
    enabled: !!user,
    select,
  });
}

const onlyActive = (habits: HabitRow[]) => habits.filter((h) => !h.archived);
const everything = (habits: HabitRow[]) => habits;

export function useHabits() {
  return useHabitsQuery(onlyActive);
}

export function useAllHabits() {
  return useHabitsQuery(everything);
}

function useInvalidateHabits() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["habits", user?.id] });
}

export function useAddHabit() {
  const { user } = useAuth();
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: async (input: NewHabitInput) => {
      const { data, error } = await supabase
        .from("habits")
        .insert({ ...input, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data as HabitRow;
    },
    onSuccess: invalidate,
  });
}

export function useAddHabits() {
  const { user } = useAuth();
  const invalidate = useInvalidateHabits();
  return useMutation({
    meta: { errorMessage: "Couldn't add those habits. Check your connection and try again." },
    mutationFn: async (inputs: NewHabitInput[]) => {
      const { error } = await supabase.from("habits").insert(inputs.map((input) => ({ ...input, user_id: user!.id })));
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useReorderHabits() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["habits", user?.id];
  return useMutation({
    meta: { errorMessage: "Couldn't save the new order. Check your connection and try again." },
    mutationFn: async (orderedIds: string[]) => {
      const { error } = await supabase.rpc("reorder_habits", { habit_ids: orderedIds });
      if (error) throw error;
    },
    onMutate: async (orderedIds) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<HabitRow[]>(queryKey, (habits = []) =>
        inCustomOrder(
          habits.map((h) => {
            const i = orderedIds.indexOf(h.id);
            return i === -1 ? h : { ...h, position: i + 1 };
          })
        )
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}

export function useUpdateHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: async ({ id, ...changes }: { id: string } & Partial<NewHabitInput>) => {
      const { data, error } = await supabase.from("habits").update(changes).eq("id", id).select().single();
      if (error) throw error;
      return data as HabitRow;
    },
    onSuccess: invalidate,
  });
}

export function useArchiveHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    meta: { errorMessage: "Couldn't update that habit. Check your connection and try again." },
    mutationFn: async ({ id, archived }: { id: string; archived: boolean }) => {
      const { error } = await supabase.from("habits").update({ archived }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    meta: { errorMessage: "Couldn't delete that habit. Check your connection and try again." },
    mutationFn: async ({ id }: { id: string }) => {
      const { error } = await supabase.from("habits").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}
