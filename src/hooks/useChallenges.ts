import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";
import { CHALLENGE_DEFINITIONS } from "@/lib/constants";
import { useToast } from "./use-toast";

export interface Challenge {
  id: string;
  user_id: string;
  challenge_id: string;
  start_date: string;
  end_date: string;
  current_progress: number;
  target: number;
  is_completed: boolean;
  reward_claimed: boolean;
  created_at: string;
}

export function useChallenges() {
  const { user } = useAuth();
  const { addXp, addCoins } = useProfile();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: challenges = [], isLoading } = useQuery({
    queryKey: ["challenges", user?.id],
    queryFn: async (): Promise<Challenge[]> => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("weekly_challenges")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data || []) as unknown as Challenge[];
    },
    enabled: !!user,
  });

  const activeChallenges = challenges.filter(c => {
    const now = new Date();
    const endDate = new Date(c.end_date);
    return endDate >= now && !c.reward_claimed;
  });

  const completedChallenges = challenges.filter(c => c.is_completed && c.reward_claimed);

  const claimReward = useMutation({
    mutationFn: async (challengeId: string) => {
      if (!user) throw new Error("Not authenticated");

      const challenge = challenges.find(c => c.id === challengeId);
      if (!challenge) throw new Error("Challenge not found");
      if (!challenge.is_completed) throw new Error("Challenge not completed");
      if (challenge.reward_claimed) throw new Error("Reward already claimed");

      const definition = CHALLENGE_DEFINITIONS.find(d => d.id === challenge.challenge_id);
      if (!definition) throw new Error("Challenge definition not found");

      // Mark as claimed
      const { error } = await supabase
        .from("weekly_challenges")
        .update({ reward_claimed: true } as never)
        .eq("id", challengeId);

      if (error) throw error;

      // Add rewards
      await addXp.mutateAsync(definition.xpReward);
      await addCoins.mutateAsync(definition.coinReward);

      return { xp: definition.xpReward, coins: definition.coinReward };
    },
    onSuccess: ({ xp, coins }) => {
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      toast({
        title: "Challenge Reward Claimed! 🎉",
        description: `You earned ${xp} XP and ${coins} coins!`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateChallengeProgress = useMutation({
    mutationFn: async ({ challengeId, progress }: { challengeId: string; progress: number }) => {
      if (!user) throw new Error("Not authenticated");

      const challenge = challenges.find(c => c.id === challengeId);
      if (!challenge) throw new Error("Challenge not found");

      const isCompleted = progress >= challenge.target;

      const { error } = await supabase
        .from("weekly_challenges")
        .update({ 
          current_progress: progress,
          is_completed: isCompleted 
        } as never)
        .eq("id", challengeId);

      if (error) throw error;

      return { isCompleted };
    },
    onSuccess: ({ isCompleted }) => {
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      if (isCompleted) {
        toast({
          title: "Challenge Complete! 🏆",
          description: "Claim your reward in the Challenges page!",
        });
      }
    },
  });

  return {
    challenges,
    activeChallenges,
    completedChallenges,
    isLoading,
    claimReward,
    updateChallengeProgress,
  };
}
