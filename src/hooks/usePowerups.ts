import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";
import { addHours, isFuture } from "date-fns";

export interface PowerupDefinition {
  id: string;
  type: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  duration_hours: number | null;
  effect_multiplier: number | null;
  is_permanent: boolean | null;
  created_at: string;
}

export interface UserPowerup {
  id: string;
  user_id: string;
  powerup_id: string;
  quantity: number | null;
  is_active: boolean | null;
  active_until: string | null;
  purchased_at: string;
  powerup?: PowerupDefinition;
}

export function usePowerups() {
  const { user } = useAuth();
  const { profile, spendCoins } = useProfile();
  const queryClient = useQueryClient();

  const { data: powerupDefinitions = [], isLoading: loadingDefinitions } = useQuery({
    queryKey: ["powerup-definitions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("powerup_definitions")
        .select("*")
        .order("cost");

      if (error) throw error;
      return data as PowerupDefinition[];
    },
  });

  const { data: userPowerups = [], isLoading: loadingUserPowerups } = useQuery({
    queryKey: ["user-powerups", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("user_powerups")
        .select(`
          *,
          powerup:powerup_definitions(*)
        `)
        .eq("user_id", user.id);

      if (error) throw error;
      return data as UserPowerup[];
    },
    enabled: !!user,
  });

  const purchasePowerup = useMutation({
    mutationFn: async (powerupId: string) => {
      if (!user || !profile) throw new Error("Not authenticated");

      const powerup = powerupDefinitions.find(p => p.id === powerupId);
      if (!powerup) throw new Error("Power-up not found");
      if (profile.coins < powerup.cost) throw new Error("Not enough coins");

      // Check if user already has this powerup
      const existingPowerup = userPowerups.find(up => up.powerup_id === powerupId);

      if (existingPowerup) {
        // Increase quantity
        const { error } = await supabase
          .from("user_powerups")
          .update({ quantity: (existingPowerup.quantity || 1) + 1 })
          .eq("id", existingPowerup.id);

        if (error) throw error;
      } else {
        // Create new record
        const { error } = await supabase
          .from("user_powerups")
          .insert({
            user_id: user.id,
            powerup_id: powerupId,
            quantity: 1,
            is_active: false,
          });

        if (error) throw error;
      }

      // Spend coins
      await spendCoins.mutateAsync(powerup.cost);

      return powerup;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-powerups"] });
    },
  });

  const activatePowerup = useMutation({
    mutationFn: async (userPowerupId: string) => {
      if (!user) throw new Error("Not authenticated");

      const userPowerup = userPowerups.find(up => up.id === userPowerupId);
      if (!userPowerup) throw new Error("Power-up not found");
      if ((userPowerup.quantity || 0) < 1) throw new Error("No power-ups available");

      const powerup = userPowerup.powerup;
      if (!powerup) throw new Error("Power-up definition not found");

      const activeUntil = powerup.duration_hours 
        ? addHours(new Date(), powerup.duration_hours).toISOString()
        : null;

      const newQuantity = (userPowerup.quantity || 1) - 1;

      const { error } = await supabase
        .from("user_powerups")
        .update({
          is_active: true,
          active_until: activeUntil,
          quantity: newQuantity,
        })
        .eq("id", userPowerupId);

      if (error) throw error;

      return { powerup, activeUntil };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-powerups"] });
    },
  });

  // Filter active powerups
  const activePowerups = userPowerups.filter(up => {
    if (!up.is_active) return false;
    if (!up.active_until) return true;
    return isFuture(new Date(up.active_until));
  });

  // Check if a specific powerup type is active
  const isPowerupActive = (type: string) => {
    return activePowerups.some(up => up.powerup?.type === type);
  };

  // Get the active multiplier for XP
  const getXpMultiplier = () => {
    const xpBoost = activePowerups.find(up => up.powerup?.type === "2x_xp");
    return xpBoost?.powerup?.effect_multiplier || 1;
  };

  // Get the active multiplier for coins
  const getCoinMultiplier = () => {
    const coinMagnet = activePowerups.find(up => up.powerup?.type === "coin_magnet");
    const luckyDay = activePowerups.find(up => up.powerup?.type === "lucky_day");
    
    let multiplier = 1;
    if (coinMagnet?.powerup?.effect_multiplier) {
      multiplier *= coinMagnet.powerup.effect_multiplier;
    }
    if (luckyDay?.powerup?.effect_multiplier) {
      multiplier *= luckyDay.powerup.effect_multiplier;
    }
    return multiplier;
  };

  return {
    powerupDefinitions,
    userPowerups,
    activePowerups,
    isLoading: loadingDefinitions || loadingUserPowerups,
    purchasePowerup,
    activatePowerup,
    isPowerupActive,
    getXpMultiplier,
    getCoinMultiplier,
  };
}
