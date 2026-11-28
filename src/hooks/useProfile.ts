import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { getLevelInfo } from "@/lib/constants";

export interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  currency: string;
  timezone: string;
  theme: string;
  xp: number;
  level: number;
  coins: number;
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null;
  streak_freeze_available: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export function useProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data as Profile | null;
    },
    enabled: !!user,
  });

  const updateProfile = useMutation({
    mutationFn: async (updates: Partial<Profile>) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;
      return data as Profile;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["profile", user?.id], data);
    },
  });

  // All reward mutations go through SQL functions so concurrent awards cannot
  // overwrite each other with a stale `profile` value (B-08).
  const awardRewards = async (
    xpAmount: number,
    coinAmount: number,
    goalCompletion = false,
  ) => {
    if (!user) throw new Error("Not authenticated");

    const { error } = await supabase.rpc("award_profile_rewards", {
      p_user_id: user.id,
      p_xp: xpAmount,
      p_coins: coinAmount,
      p_goal_completion: goalCompletion,
    });

    if (error) throw error;
    await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
  };

  const addXp = useMutation({
    mutationFn: async (xpAmount: number) => {
      const leveledUp = profile
        ? getLevelInfo(profile.xp + xpAmount).level > profile.level
        : false;

      await awardRewards(xpAmount, 0);
      return { leveledUp };
    },
  });

  const addCoins = useMutation({
    mutationFn: async (coinAmount: number) => {
      await awardRewards(0, coinAmount);
    },
  });

  const spendCoins = useMutation({
    mutationFn: async (coinAmount: number) => {
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.rpc("spend_coins", {
        p_amount: coinAmount,
      });

      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
    },
  });

  const levelInfo = profile ? getLevelInfo(profile.xp) : null;

  return {
    profile,
    isLoading,
    error,
    updateProfile,
    addXp,
    addCoins,
    spendCoins,
    levelInfo,
  };
}
