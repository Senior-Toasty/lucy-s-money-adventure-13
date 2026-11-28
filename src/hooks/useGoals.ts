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

/** Canceling a goal archives it; contribution rows are never deleted. */
type ArchivedStatus = "cancelled";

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

      const { data, error } = await supabase.rpc("contribute_to_goal", {
        p_goal_id: goalId,
        p_amount: amount,
        p_note: note ?? null,
      });

      if (error) throw error;

      return data as unknown as {
        goal: Goal;
        completed: boolean;
        xp_earned: number;
        coins_earned: number;
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["goal-contributions", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
    },
  });

  const setGoalStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ArchivedStatus | "active" }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("goals")
        .update({ status })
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

  const withdrawFromGoal = useMutation({
    mutationFn: async ({ goalId, amount, note }: { goalId: string; amount: number; note?: string }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase.rpc("withdraw_from_goal", {
        p_goal_id: goalId,
        p_amount: amount,
        p_note: note ?? null,
      });

      if (error) throw error;
      return data as unknown as { goal: Goal; withdrawn: number };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["goal-contributions", user?.id] });
    },
  });

  const archiveGoal = useMutation({
    mutationFn: (id: string) => setGoalStatus.mutateAsync({ id, status: "cancelled" }),
  });

  const restoreGoal = useMutation({
    mutationFn: (id: string) => setGoalStatus.mutateAsync({ id, status: "active" }),
  });

  const activeGoals = goals.filter(g => g.status === "active");
  const completedGoals = goals.filter(g => g.status === "completed");
  const cancelledGoals = goals.filter(g => g.status === "cancelled");

  return {
    goals,
    activeGoals,
    completedGoals,
    cancelledGoals,
    isLoading,
    error,
    addGoal,
    updateGoal,
    contributeToGoal,
    withdrawFromGoal,
    archiveGoal,
    restoreGoal,
  };
}
