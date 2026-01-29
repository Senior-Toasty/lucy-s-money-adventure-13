import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { useProfile } from "@/hooks/useProfile";
import { useDailyRewards } from "@/hooks/useDailyRewards";
import { useAchievementChecker, UnlockedAchievementResult } from "@/hooks/useAchievementChecker";
import { PremiumAchievementToast } from "@/components/gamification/PremiumAchievementToast";
import { PremiumLevelUpToast } from "@/components/gamification/PremiumLevelUpToast";
import { DailyRewardModal } from "@/components/gamification/DailyRewardModal";
import { getLevelInfo } from "@/lib/constants";

interface GamificationContextType {
  showDailyReward: () => void;
  checkAchievements: () => Promise<void>;
  xpMultiplier: number;
  coinMultiplier: number;
}

const GamificationContext = createContext<GamificationContextType | null>(null);

export function useGamification() {
  const context = useContext(GamificationContext);
  if (!context) {
    throw new Error("useGamification must be used within GamificationProvider");
  }
  return context;
}

interface GamificationProviderProps {
  children: ReactNode;
}

export function GamificationProvider({ children }: GamificationProviderProps) {
  const { profile } = useProfile();
  const { canClaim, claimDailyReward } = useDailyRewards();
  const { checkAndUnlockAchievements } = useAchievementChecker();

  const [showDailyRewardModal, setShowDailyRewardModal] = useState(false);
  const [claimedReward, setClaimedReward] = useState<{
    coins: number;
    xp: number;
    bonus: string | null;
    newStreak: number;
  } | null>(null);
  
  const [achievementQueue, setAchievementQueue] = useState<UnlockedAchievementResult[]>([]);
  const [currentAchievement, setCurrentAchievement] = useState<UnlockedAchievementResult | null>(null);
  
  const [levelUpLevel, setLevelUpLevel] = useState<number | null>(null);
  const [prevLevel, setPrevLevel] = useState<number | null>(null);

  // Track level changes
  useEffect(() => {
    if (profile) {
      const currentLevelInfo = getLevelInfo(profile.xp);
      if (prevLevel !== null && currentLevelInfo.level > prevLevel) {
        setLevelUpLevel(currentLevelInfo.level);
      }
      setPrevLevel(currentLevelInfo.level);
    }
  }, [profile?.xp]);

  // Show daily reward modal on first load if claimable
  useEffect(() => {
    if (canClaim && profile) {
      const timer = setTimeout(() => {
        setShowDailyRewardModal(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [canClaim, profile]);

  // Process achievement queue
  useEffect(() => {
    if (achievementQueue.length > 0 && !currentAchievement) {
      setCurrentAchievement(achievementQueue[0]);
      setAchievementQueue(prev => prev.slice(1));
    }
  }, [achievementQueue, currentAchievement]);

  // Auto-dismiss achievement toast
  useEffect(() => {
    if (currentAchievement) {
      const timer = setTimeout(() => {
        setCurrentAchievement(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [currentAchievement]);

  const showDailyReward = useCallback(() => {
    setShowDailyRewardModal(true);
  }, []);

  const handleClaimDailyReward = async () => {
    try {
      const result = await claimDailyReward.mutateAsync();
      setClaimedReward({
        coins: result.coins,
        xp: result.xp,
        bonus: result.bonus,
        newStreak: result.newStreak,
      });
      
      // Check for achievements after claiming
      setTimeout(() => {
        checkAchievements();
      }, 2000);
    } catch (error) {
      console.error("Failed to claim daily reward:", error);
    }
  };

  const checkAchievements = useCallback(async () => {
    try {
      const unlocked = await checkAndUnlockAchievements.mutateAsync();
      if (unlocked.length > 0) {
        setAchievementQueue(prev => [...prev, ...unlocked]);
      }
    } catch (error) {
      console.error("Failed to check achievements:", error);
    }
  }, [checkAndUnlockAchievements]);

  const closeDailyRewardModal = () => {
    setShowDailyRewardModal(false);
    setClaimedReward(null);
  };

  const value: GamificationContextType = {
    showDailyReward,
    checkAchievements,
    xpMultiplier: 1, // Will be updated when powerups are integrated
    coinMultiplier: 1,
  };

  return (
    <GamificationContext.Provider value={value}>
      {children}

      {/* Daily Reward Modal */}
      <DailyRewardModal
        isOpen={showDailyRewardModal}
        onClose={closeDailyRewardModal}
        onClaim={handleClaimDailyReward}
        currentStreak={profile?.current_streak || 0}
        isLoading={claimDailyReward.isPending}
        claimedReward={claimedReward}
      />

      {/* Premium Achievement Toast */}
      <PremiumAchievementToast
        achievement={currentAchievement}
        onClose={() => setCurrentAchievement(null)}
      />

      {/* Premium Level Up Toast */}
      <PremiumLevelUpToast
        newLevel={levelUpLevel}
        onClose={() => setLevelUpLevel(null)}
      />
    </GamificationContext.Provider>
  );
}
