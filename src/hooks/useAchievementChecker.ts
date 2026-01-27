import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";
import { useAchievements } from "./useAchievements";
import { useTransactions } from "./useTransactions";
import { useGoals } from "./useGoals";
import { useBudgets } from "./useBudgets";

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

export function useAchievementChecker() {
  const { user } = useAuth();
  const { profile, addXp, addCoins } = useProfile();
  const { allAchievements, userAchievements } = useAchievements();
  const { transactions } = useTransactions();
  const { goals } = useGoals();
  const { budgets } = useBudgets();
  const queryClient = useQueryClient();

  const checkAndUnlockAchievements = useMutation({
    mutationFn: async (): Promise<UnlockedAchievementResult[]> => {
      if (!user || !profile) return [];

      const unlockedIds = new Set(userAchievements.map(ua => ua.achievement_id));
      const newlyUnlocked: UnlockedAchievementResult[] = [];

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

          case "coins_earned":
            // We'll track total coins earned separately in future
            // For now, use current coins as approximation
            shouldUnlock = profile.coins >= achievement.condition_value;
            break;

          case "goals_created":
            shouldUnlock = goals.length >= achievement.condition_value;
            break;

          case "goals_completed":
            const completedGoals = goals.filter(g => g.status === "completed");
            shouldUnlock = completedGoals.length >= achievement.condition_value;
            break;

          case "budgets_created":
            shouldUnlock = budgets.length >= achievement.condition_value;
            break;

          case "total_saved":
            const totalSaved = goals.reduce((sum, g) => sum + Number(g.current_amount), 0);
            shouldUnlock = totalSaved >= achievement.condition_value;
            break;

          // Special achievements are handled elsewhere
          case "special":
            break;
        }

        if (shouldUnlock) {
          // Insert the achievement
          const { error } = await supabase
            .from("user_achievements")
            .insert({
              user_id: user.id,
              achievement_id: achievement.id,
            });

          if (!error) {
            newlyUnlocked.push({
              id: achievement.id,
              code: achievement.code,
              name: achievement.name,
              description: achievement.description,
              icon: achievement.icon,
              rarity: achievement.rarity || "common",
              xp_reward: achievement.xp_reward || 50,
              coin_reward: achievement.coin_reward || 25,
            });

            // Award XP and coins
            if (achievement.xp_reward) {
              await addXp.mutateAsync(achievement.xp_reward);
            }
            if (achievement.coin_reward) {
              await addCoins.mutateAsync(achievement.coin_reward);
            }
          }
        }
      }

      return newlyUnlocked;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-achievements"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  // Check for special time-based achievements
  const checkSpecialAchievement = useMutation({
    mutationFn: async (achievementCode: string): Promise<UnlockedAchievementResult | null> => {
      if (!user || !profile) return null;

      const achievement = allAchievements.find(a => a.code === achievementCode);
      if (!achievement) return null;

      const unlockedIds = new Set(userAchievements.map(ua => ua.achievement_id));
      if (unlockedIds.has(achievement.id)) return null;

      const { error } = await supabase
        .from("user_achievements")
        .insert({
          user_id: user.id,
          achievement_id: achievement.id,
        });

      if (error) return null;

      // Award XP and coins
      if (achievement.xp_reward) {
        await addXp.mutateAsync(achievement.xp_reward);
      }
      if (achievement.coin_reward) {
        await addCoins.mutateAsync(achievement.coin_reward);
      }

      return {
        id: achievement.id,
        code: achievement.code,
        name: achievement.name,
        description: achievement.description,
        icon: achievement.icon,
        rarity: achievement.rarity || "common",
        xp_reward: achievement.xp_reward || 50,
        coin_reward: achievement.coin_reward || 25,
      };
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
