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

  const addXp = useMutation({
    mutationFn: async (xpAmount: number) => {
      if (!user || !profile) throw new Error("Not authenticated");

      const newXp = profile.xp + xpAmount;
      const levelInfo = getLevelInfo(newXp);

      const { data, error } = await supabase
        .from("profiles")
        .update({ 
          xp: newXp,
          level: levelInfo.level,
        })
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;
      return { profile: data as Profile, leveledUp: levelInfo.level > profile.level };
    },
    onSuccess: ({ profile }) => {
      queryClient.setQueryData(["profile", user?.id], profile);
    },
  });

  const addCoins = useMutation({
    mutationFn: async (coinAmount: number) => {
      if (!user || !profile) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("profiles")
        .update({ coins: profile.coins + coinAmount })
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

  const spendCoins = useMutation({
    mutationFn: async (coinAmount: number) => {
      if (!user || !profile) throw new Error("Not authenticated");
      if (profile.coins < coinAmount) throw new Error("Not enough coins");

      const { data, error } = await supabase
        .from("profiles")
        .update({ coins: profile.coins - coinAmount })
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
