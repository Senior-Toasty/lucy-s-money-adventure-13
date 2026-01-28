import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";
import { THEMES } from "@/lib/constants";

export interface UserTheme {
  id: string;
  user_id: string;
  theme_id: string;
  unlocked_at: string;
}

export function useUserThemes() {
  const { user } = useAuth();
  const { profile, updateProfile, spendCoins } = useProfile();
  const queryClient = useQueryClient();

  const { data: unlockedThemes = [], isLoading } = useQuery({
    queryKey: ["user-themes", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("user_themes")
        .select("*")
        .eq("user_id", user.id);

      if (error) throw error;
      return data as UserTheme[];
    },
    enabled: !!user,
  });

  const purchaseTheme = useMutation({
    mutationFn: async (themeId: string) => {
      if (!user || !profile) throw new Error("Not authenticated");

      const theme = THEMES.find(t => t.id === themeId);
      if (!theme) throw new Error("Theme not found");
      if (theme.cost === 0) throw new Error("This theme is free");
      if (profile.coins < theme.cost) throw new Error("Not enough coins");
      
      // Check if already unlocked
      const alreadyUnlocked = unlockedThemes.some(ut => ut.theme_id === themeId);
      if (alreadyUnlocked) throw new Error("Theme already unlocked");

      // Spend coins and unlock theme
      await spendCoins.mutateAsync(theme.cost);

      const { error } = await supabase
        .from("user_themes")
        .insert({
          user_id: user.id,
          theme_id: themeId,
        });

      if (error) throw error;

      return theme;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-themes"] });
    },
  });

  const applyTheme = useMutation({
    mutationFn: async (themeId: string) => {
      if (!user || !profile) throw new Error("Not authenticated");

      const theme = THEMES.find(t => t.id === themeId);
      if (!theme) throw new Error("Theme not found");

      // Check if theme is unlocked (free themes or purchased)
      const isUnlocked = theme.cost === 0 || unlockedThemes.some(ut => ut.theme_id === themeId);
      if (!isUnlocked) throw new Error("Theme not unlocked");

      // Update profile theme
      await updateProfile.mutateAsync({ theme: themeId });

      // Apply theme to document
      if (themeId === "classic-lucy") {
        document.documentElement.className = "";
      } else {
        document.documentElement.className = `theme-${themeId}`;
      }

      return theme;
    },
  });

  // All themes are now free and unlocked by default
  const isThemeUnlocked = (themeId: string) => {
    return true; // All themes are free now!
  };

  // Get all themes with unlock status
  const themesWithStatus = THEMES.map(theme => ({
    ...theme,
    unlocked: true, // All themes are free!
    isActive: profile?.theme === theme.id,
  }));

  // Get themes by category
  const getThemesByCategory = (category: string) => 
    themesWithStatus.filter(t => t.category === category);

  // Get unique categories
  const categories = [...new Set(THEMES.map(t => t.category))];

  return {
    unlockedThemes,
    themesWithStatus,
    categories,
    getThemesByCategory,
    isLoading,
    purchaseTheme,
    applyTheme,
    isThemeUnlocked,
    currentTheme: profile?.theme || "classic-lucy",
  };
}
