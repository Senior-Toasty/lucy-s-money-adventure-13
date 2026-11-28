import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";
import { useAchievements } from "./useAchievements";
import { useTransactions } from "./useTransactions";
import { useGoals } from "./useGoals";
import { useBudgets } from "./useBudgets";
import { fromDbAmount, sumCents } from "@/lib/money";

export interface UnlockedAchievementResult {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  rarity: string;
  xp_reward: number;
  coin_reward: number;
}

interface UnlockRpcResult {
  unlocked: boolean;
  definition?: {
    id: string;
    code: string;
    name: string;
    description: string;
    icon: string;
    rarity: string | null;
    xp_reward: number | null;
    coin_reward: number | null;
  };
}

export function useAchievementChecker() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { allAchievements, userAchievements } = useAchievements();
  const { transactions } = useTransactions();
  const { goals } = useGoals();
  const { budgets } = useBudgets();
  const queryClient = useQueryClient();

  const toResult = (definition: NonNullable<UnlockRpcResult["definition"]>): UnlockedAchievementResult => ({
    id: definition.id,
    code: definition.code,
    name: definition.name,
    description: definition.description,
    icon: definition.icon,
    rarity: definition.rarity || "common",
    xp_reward: definition.xp_reward ?? 50,
    coin_reward: definition.coin_reward ?? 25,
  });

  const unlock = async (code: string): Promise<UnlockedAchievementResult | null> => {
    const { data, error } = await supabase.rpc("unlock_achievement", { p_code: code });
    if (error) throw error;

    const result = data as unknown as UnlockRpcResult | null;
    if (!result?.unlocked || !result.definition) return null;
    return toResult(result.definition);
  };

  const checkAndUnlockAchievements = useMutation({
    mutationFn: async (): Promise<UnlockedAchievementResult[]> => {
      if (!user || !profile) return [];

      const unlockedIds = new Set(userAchievements.map((ua) => ua.achievement_id));
      const newlyUnlocked: UnlockedAchievementResult[] = [];
      const totalSavedCents = sumCents(goals.map((goal) => fromDbAmount(goal.current_amount)));

      for (const achievement of allAchievements) {
        if (unlockedIds.has(achievement.id)) continue;

        let shouldUnlock = false;

        switch (achievement.condition_type) {
          case "transactions_count":
            shouldUnlock = transactions.length >= achievement.condition_value;
            break;

          case "streak_days":
            shouldUnlock = profile.current_streak >= achievement.condition_value;
            break;

          case "level_reached":
            shouldUnlock = profile.level >= achievement.condition_value;
            break;

          case "goals_created":
            shouldUnlock = goals.length >= achievement.condition_value;
            break;

          case "goals_completed":
            shouldUnlock =
              goals.filter((goal) => goal.status === "completed").length >= achievement.condition_value;
            break;

          case "budgets_created":
            shouldUnlock = budgets.length >= achievement.condition_value;
            break;

          // The seeded definitions use `savings_total`; older clients used `total_saved`.
          case "savings_total":
          case "total_saved":
            shouldUnlock = totalSavedCents >= achievement.condition_value * 100;
            break;

          // Special achievements are unlocked from explicit events elsewhere.
          case "special":
          case "coins_earned":
            break;
        }

        if (!shouldUnlock) continue;

        const unlocked = await unlock(achievement.code);
        if (unlocked) newlyUnlocked.push(unlocked);
      }

      return newlyUnlocked;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-achievements"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  const checkSpecialAchievement = useMutation({
    mutationFn: async (achievementCode: string): Promise<UnlockedAchievementResult | null> => {
      if (!user || !profile) return null;
      return unlock(achievementCode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-achievements"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  return {
    checkAndUnlockAchievements,
    checkSpecialAchievement,
  };
}
