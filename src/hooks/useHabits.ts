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

async function fetchHabits(userId: string, includeArchived: boolean): Promise<HabitRow[]> {
  let query = supabase.from("habits").select("*").eq("user_id", userId).order("created_at");
  if (!includeArchived) query = query.eq("archived", false);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export function useHabits() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["habits", user?.id, "active"],
    queryFn: () => fetchHabits(user!.id, false),
    enabled: !!user,
  });
}

export function useAllHabits() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["habits", user?.id, "all"],
    queryFn: () => fetchHabits(user!.id, true),
    enabled: !!user,
  });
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
    mutationFn: async ({ id }: { id: string }) => {
      const { error } = await supabase.from("habits").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}
