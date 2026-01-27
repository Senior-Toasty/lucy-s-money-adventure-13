import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";
import { getStreakReward } from "@/lib/constants";
import { format, differenceInDays, parseISO, startOfDay } from "date-fns";

export interface DailyReward {
  id: string;
  user_id: string;
  claim_date: string;
  coins_earned: number;
  xp_earned: number;
  streak_day: number;
  bonus_reward: string | null;
  created_at: string;
}

export function useDailyRewards() {
  const { user } = useAuth();
  const { profile, updateProfile, addXp, addCoins } = useProfile();
  const queryClient = useQueryClient();

  const today = format(new Date(), "yyyy-MM-dd");

  const { data: todayReward, isLoading: checkingToday } = useQuery({
    queryKey: ["daily-reward-today", user?.id, today],
    queryFn: async () => {
      if (!user) return null;

      const { data, error } = await supabase
        .from("daily_rewards")
        .select("*")
        .eq("user_id", user.id)
        .eq("claim_date", today)
        .maybeSingle();

      if (error) throw error;
      return data as DailyReward | null;
    },
    enabled: !!user,
  });

  const { data: rewardHistory = [] } = useQuery({
    queryKey: ["daily-rewards-history", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("daily_rewards")
        .select("*")
        .eq("user_id", user.id)
        .order("claim_date", { ascending: false })
        .limit(30);

      if (error) throw error;
      return data as DailyReward[];
    },
    enabled: !!user,
  });

  const claimDailyReward = useMutation({
    mutationFn: async () => {
      if (!user || !profile) throw new Error("Not authenticated");
      if (todayReward) throw new Error("Already claimed today");

      // Calculate streak
      let newStreak = 1;
      const lastActive = profile.last_active_date;
      
      if (lastActive) {
        const lastActiveDate = startOfDay(parseISO(lastActive));
        const todayDate = startOfDay(new Date());
        const daysDiff = differenceInDays(todayDate, lastActiveDate);
        
        if (daysDiff === 1) {
          newStreak = profile.current_streak + 1;
        } else if (daysDiff === 0) {
          newStreak = profile.current_streak;
        }
      }

      const reward = getStreakReward(newStreak);
      const bonusText = "bonus" in reward && reward.bonus ? String(reward.bonus) : null;

      // Insert daily reward record
      const { data: rewardData, error: rewardError } = await supabase
        .from("daily_rewards")
        .insert({
          user_id: user.id,
          claim_date: today,
          coins_earned: reward.coins,
          xp_earned: reward.xp,
          streak_day: newStreak,
          bonus_reward: bonusText,
        })
        .select()
        .single();

      if (rewardError) throw rewardError;

      // Update profile with new streak, coins, xp, and last_active_date
      const longestStreak = Math.max(profile.longest_streak, newStreak);
      
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          current_streak: newStreak,
          longest_streak: longestStreak,
          last_active_date: today,
          coins: profile.coins + reward.coins,
          xp: profile.xp + reward.xp,
        })
        .eq("user_id", user.id);

      if (profileError) throw profileError;

      return {
        reward: rewardData as DailyReward,
        newStreak,
        coins: reward.coins,
        xp: reward.xp,
        bonus: bonusText,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["daily-reward-today"] });
      queryClient.invalidateQueries({ queryKey: ["daily-rewards-history"] });
    },
  });

  const canClaim = !todayReward && !!profile;
  const nextReward = profile ? getStreakReward(profile.current_streak + 1) : null;

  return {
    todayReward,
    rewardHistory,
    canClaim,
    nextReward,
    isLoading: checkingToday,
    claimDailyReward,
  };
}
