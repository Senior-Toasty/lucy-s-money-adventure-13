import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface AchievementDefinition {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  xp_reward: number;
  coin_reward: number;
  condition_type: string;
  condition_value: number;
  is_secret: boolean;
  created_at: string;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  achievement?: AchievementDefinition;
}

export function useAchievements() {
  const { user } = useAuth();

  const { data: allAchievements = [], isLoading: loadingDefinitions } = useQuery({
    queryKey: ["achievement-definitions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("achievement_definitions")
        .select("*")
        .order("rarity");

      if (error) throw error;
      return data as AchievementDefinition[];
    },
  });

  const { data: userAchievements = [], isLoading: loadingUser } = useQuery({
    queryKey: ["user-achievements", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("user_achievements")
        .select(`
          *,
          achievement:achievement_definitions(*)
        `)
        .eq("user_id", user.id);

      if (error) throw error;
      return data as UserAchievement[];
    },
    enabled: !!user,
  });

  const unlockedIds = new Set(userAchievements.map(ua => ua.achievement_id));

  const unlockedAchievements = allAchievements.filter(a => unlockedIds.has(a.id));
  const lockedAchievements = allAchievements.filter(a => !unlockedIds.has(a.id) && !a.is_secret);
  const secretAchievements = allAchievements.filter(a => a.is_secret && !unlockedIds.has(a.id));

  const rarityOrder = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };

  return {
    allAchievements,
    userAchievements,
    unlockedAchievements: unlockedAchievements.sort((a, b) => rarityOrder[b.rarity] - rarityOrder[a.rarity]),
    lockedAchievements: lockedAchievements.sort((a, b) => rarityOrder[a.rarity] - rarityOrder[b.rarity]),
    secretAchievements,
    isLoading: loadingDefinitions || loadingUser,
    progress: allAchievements.length > 0 
      ? Math.round((unlockedAchievements.length / allAchievements.length) * 100) 
      : 0,
    totalUnlocked: unlockedAchievements.length,
    totalAchievements: allAchievements.length,
  };
}
