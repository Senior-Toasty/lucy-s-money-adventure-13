import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface Goal {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  icon: string;
  color: string;
  status: "active" | "completed" | "cancelled";
  xp_reward: number;
  created_at: string;
  updated_at: string;
}

export interface GoalInput {
  name: string;
  description?: string;
  target_amount: number;
  deadline?: string;
  icon?: string;
  color?: string;
}

export function useGoals() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: goals = [], isLoading, error } = useQuery({
    queryKey: ["goals", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("goals")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Goal[];
    },
    enabled: !!user,
  });

  const addGoal = useMutation({
    mutationFn: async (input: GoalInput) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("goals")
        .insert({
          user_id: user.id,
          ...input,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Goal;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals", user?.id] });
    },
  });

  const updateGoal = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Goal> & { id: string }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("goals")
        .update(updates)
        .eq("id", id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;
      return data as Goal;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals", user?.id] });
    },
  });

  const contributeToGoal = useMutation({
    mutationFn: async ({ goalId, amount, note }: { goalId: string; amount: number; note?: string }) => {
      if (!user) throw new Error("Not authenticated");

      // Add contribution record
      const { error: contribError } = await supabase
        .from("goal_contributions")
        .insert({
          user_id: user.id,
          goal_id: goalId,
          amount,
          note,
        });

      if (contribError) throw contribError;

      // Get current goal
      const { data: goal, error: goalError } = await supabase
        .from("goals")
        .select("*")
        .eq("id", goalId)
        .single();

      if (goalError) throw goalError;

      const newAmount = Number(goal.current_amount) + amount;
      const isCompleted = newAmount >= Number(goal.target_amount);

      // Update goal
      const { data: updatedGoal, error: updateError } = await supabase
        .from("goals")
        .update({
          current_amount: newAmount,
          status: isCompleted ? "completed" : "active",
        })
        .eq("id", goalId)
        .select()
        .single();

      if (updateError) throw updateError;

      return { goal: updatedGoal as Goal, completed: isCompleted };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals", user?.id] });
    },
  });

  const deleteGoal = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("goals")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals", user?.id] });
    },
  });

  const activeGoals = goals.filter(g => g.status === "active");
  const completedGoals = goals.filter(g => g.status === "completed");

  return {
    goals,
    activeGoals,
    completedGoals,
    isLoading,
    error,
    addGoal,
    updateGoal,
    contributeToGoal,
    deleteGoal,
  };
}
