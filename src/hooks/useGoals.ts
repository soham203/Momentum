import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthProvider";
import type { GoalRow, HabitCategory } from "../data/types";

export interface NewGoalInput {
  title: string;
  category: HabitCategory;
  progress: number;
  deadline: string | null;
  linked_habit_id: string | null;
  target_count: number | null;
}

export function useGoals() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["goals", user?.id],
    queryFn: async (): Promise<GoalRow[]> => {
      const { data, error } = await supabase
        .from("goals")
        .select("*")
        .eq("user_id", user!.id)
        .eq("status", "active")
        .order("created_at");
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

function useInvalidateGoals() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["goals", user?.id] });
}

export function useAddGoal() {
  const { user } = useAuth();
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async (input: NewGoalInput) => {
      const { data, error } = await supabase
        .from("goals")
        .insert({ ...input, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data as GoalRow;
    },
    onSuccess: invalidate,
  });
}

export function useUpdateGoal() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async ({ id, ...changes }: { id: string } & Partial<NewGoalInput>) => {
      const { data, error } = await supabase.from("goals").update(changes).eq("id", id).select().single();
      if (error) throw error;
      return data as GoalRow;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteGoal() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { error } = await supabase.from("goals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}
