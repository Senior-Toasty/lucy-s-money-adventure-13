import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface Budget {
  id: string;
  user_id: string;
  category_id: string | null;
  name: string;
  amount: number;
  period: string;
  alert_threshold: number;
  rollover_enabled: boolean;
  rollover_amount: number;
  start_date: string;
  created_at: string;
  updated_at: string;
  spent?: number;
  remaining?: number;
  percentage?: number;
}

export interface BudgetInput {
  name: string;
  amount: number;
  category_id?: string;
  period?: string;
  alert_threshold?: number;
  rollover_enabled?: boolean;
}

export function useBudgets() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: budgets = [], isLoading, error } = useQuery({
    queryKey: ["budgets", user?.id],
    queryFn: async () => {
      if (!user) return [];

      // Get budgets
      const { data: budgetsData, error: budgetsError } = await supabase
        .from("budgets")
        .select("*")
        .eq("user_id", user.id)
        .order("name");

      if (budgetsError) throw budgetsError;

      // Get current month's transactions for spending calculation
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { data: transactions, error: txError } = await supabase
        .from("transactions")
        .select("category_id, amount")
        .eq("user_id", user.id)
        .eq("type", "expense")
        .gte("transaction_date", startOfMonth.toISOString().split("T")[0]);

      if (txError) throw txError;

      // Calculate spending per category
      const spendingByCategory: Record<string, number> = {};
      transactions?.forEach(tx => {
        if (tx.category_id) {
          spendingByCategory[tx.category_id] = (spendingByCategory[tx.category_id] || 0) + Number(tx.amount);
        }
      });

      // Enrich budgets with spending data
      return budgetsData.map(budget => {
        const spent = budget.category_id ? spendingByCategory[budget.category_id] || 0 : 0;
        const amount = Number(budget.amount);
        return {
          ...budget,
          spent,
          remaining: amount - spent,
          percentage: amount > 0 ? Math.min((spent / amount) * 100, 100) : 0,
        };
      }) as Budget[];
    },
    enabled: !!user,
  });

  const addBudget = useMutation({
    mutationFn: async (input: BudgetInput) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("budgets")
        .insert({
          user_id: user.id,
          ...input,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Budget;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets", user?.id] });
    },
  });

  const updateBudget = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Budget> & { id: string }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("budgets")
        .update(updates)
        .eq("id", id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;
      return data as Budget;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets", user?.id] });
    },
  });

  const deleteBudget = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("budgets")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets", user?.id] });
    },
  });

  const overBudget = budgets.filter(b => (b.percentage || 0) >= 100);
  const nearBudget = budgets.filter(b => (b.percentage || 0) >= (b.alert_threshold || 80) && (b.percentage || 0) < 100);

  return {
    budgets,
    isLoading,
    error,
    addBudget,
    updateBudget,
    deleteBudget,
    overBudget,
    nearBudget,
    totalBudgeted: budgets.reduce((sum, b) => sum + Number(b.amount), 0),
    totalSpent: budgets.reduce((sum, b) => sum + (b.spent || 0), 0),
  };
}
