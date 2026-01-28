import { useEffect, useCallback } from "react";
import { useBudgets } from "./useBudgets";
import { useToast } from "./use-toast";
import { getRandomMessage } from "@/lib/constants";

export function useBudgetAlerts() {
  const { budgets, nearBudget, overBudget } = useBudgets();
  const { toast } = useToast();

  const checkBudgetAlerts = useCallback(() => {
    // Alert for near-budget items (first time only)
    nearBudget.forEach((budget) => {
      const storageKey = `budget-alert-near-${budget.id}-${new Date().toISOString().split("T")[0]}`;
      if (!localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, "true");
        toast({
          title: `⚠️ Budget Alert: ${budget.name}`,
          description: getRandomMessage("budgetAlert", { 
            budget: budget.name, 
            percentage: Math.round(budget.percentage || 0) 
          }),
          variant: "default",
        });
      }
    });

    // Alert for over-budget items (first time only)
    overBudget.forEach((budget) => {
      const storageKey = `budget-alert-over-${budget.id}-${new Date().toISOString().split("T")[0]}`;
      if (!localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, "true");
        toast({
          title: `🚨 Over Budget: ${budget.name}`,
          description: `You've exceeded your ${budget.name} budget. Consider slowing down spending!`,
          variant: "destructive",
        });
      }
    });
  }, [nearBudget, overBudget, toast]);

  useEffect(() => {
    if (budgets.length > 0) {
      checkBudgetAlerts();
    }
  }, [budgets, checkBudgetAlerts]);

  // Summary stats for display
  const alertStats = {
    nearBudgetCount: nearBudget.length,
    overBudgetCount: overBudget.length,
    healthyBudgetCount: budgets.length - nearBudget.length - overBudget.length,
    hasAlerts: nearBudget.length > 0 || overBudget.length > 0,
  };

  return {
    nearBudget,
    overBudget,
    alertStats,
    checkBudgetAlerts,
  };
}
