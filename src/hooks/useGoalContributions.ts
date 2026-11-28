import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface GoalContribution {
  id: string;
  user_id: string;
  goal_id: string;
  amount: number;
  note: string | null;
  created_at: string;
  /** Present after the ledger v2 migration; legacy rows are contributions. */
  entry_type?: "contribution" | "withdrawal";
  is_deleted?: boolean;
}

export function useGoalContributions(goalId: string | null) {
  const { user } = useAuth();

  const query = useQuery({
    queryKey: ["goal-contributions", user?.id, goalId],
    queryFn: async () => {
      if (!user || !goalId) return [];

      const { data, error } = await supabase
        .from("goal_contributions")
        .select("*")
        .eq("user_id", user.id)
        .eq("goal_id", goalId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data as GoalContribution[]).filter((entry) => !entry.is_deleted);
    },
    enabled: !!user && !!goalId,
  });

  return {
    entries: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
  };
}
