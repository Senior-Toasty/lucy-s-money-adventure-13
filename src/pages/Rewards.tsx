import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useProfile } from "@/hooks/useProfile";
import { useDailyRewards } from "@/hooks/useDailyRewards";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { XpProgressBar } from "@/components/gamification/XpProgressBar";
import { StreakDisplay } from "@/components/gamification/StreakDisplay";
import { CoinBalance } from "@/components/gamification/CoinBalance";
import { DailyRewardModal } from "@/components/gamification/DailyRewardModal";
import { AchievementsTab } from "@/components/rewards/AchievementsTab";
import { ShopTab } from "@/components/rewards/ShopTab";
import { ThemesTab } from "@/components/rewards/ThemesTab";
import { 
  Trophy,
  Gift,
  Sparkles,
  Flame,
  ChevronRight,
} from "lucide-react";
import { getStreakReward } from "@/lib/constants";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 },
};

export default function Rewards() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { profile, levelInfo, isLoading: profileLoading } = useProfile();
  const { canClaim, claimDailyReward, todayReward } = useDailyRewards();
  
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [claimedReward, setClaimedReward] = useState<{
    coins: number;
    xp: number;
    bonus: string | null;
    newStreak: number;
  } | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const handleClaimReward = async () => {
    try {
      const result = await claimDailyReward.mutateAsync();
      setClaimedReward({
        coins: result.coins,
        xp: result.xp,
        bonus: result.bonus,
        newStreak: result.newStreak,
      });
    } catch (error) {
      console.error("Failed to claim reward:", error);
    }
  };

  if (authLoading || profileLoading) {
    return (
      <AppLayout>
        <div className="p-4 space-y-4">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
          </div>
          <Skeleton className="h-32 w-full rounded-2xl" />
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!profile) return null;

  const streakReward = getStreakReward(profile.current_streak);

  return (
    <AppLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-4 space-y-4 pb-28"
      >
        {/* XP Progress */}
        <motion.div variants={itemVariants}>
          <XpProgressBar
            level={levelInfo?.level || 1}
            title={levelInfo?.title || "Coin Collector"}
            currentXp={levelInfo?.currentLevelXp || 0}
            xpForNextLevel={levelInfo?.xpForNextLevel || 500}
            progress={levelInfo?.progress || 0}
          />
        </motion.div>

        {/* Stats Row */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
          <StreakDisplay
            currentStreak={profile.current_streak}
            longestStreak={profile.longest_streak}
            hasFreezeAvailable={profile.streak_freeze_available || false}
            onClick={() => setShowDailyReward(true)}
          />
          <CoinBalance 
            coins={profile.coins} 
            onClick={() => {
              // Scroll to shop tab
            }}
          />
        </motion.div>

        {/* Daily Reward Card */}
        <motion.div variants={itemVariants}>
          <Card 
            className={`border-2 ${canClaim ? 'border-coins/50 cursor-pointer hover:border-coins' : 'border-dashed border-muted-foreground/30'} transition-colors`}
            onClick={() => canClaim && setShowDailyReward(true)}
          >
            <CardContent className="p-4 flex items-center gap-4">
              <motion.div 
                className={`w-14 h-14 rounded-2xl flex items-center justify-center ${canClaim ? 'bg-coins/20' : 'bg-muted'}`}
                animate={canClaim ? { 
                  scale: [1, 1.05, 1],
                  rotate: [0, 3, -3, 0]
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Gift className={`w-7 h-7 ${canClaim ? 'text-coins' : 'text-muted-foreground'}`} />
              </motion.div>
              <div className="flex-1">
                <h3 className="font-bold">
                  {canClaim ? 'Daily Reward Available!' : 'Daily Reward Claimed'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {canClaim 
                    ? `Tap to claim ${streakReward.coins} coins + ${streakReward.xp} XP`
                    : `Come back tomorrow for more rewards!`}
                </p>
                {"bonus" in streakReward && streakReward.bonus && canClaim && (
                  <p className="text-xs text-coins font-medium mt-1">
                    + {streakReward.bonus}!
                  </p>
                )}
              </div>
              {canClaim && (
                <Sparkles className="w-6 h-6 text-coins animate-pulse" />
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Weekly Challenges Link */}
        <motion.div variants={itemVariants}>
          <Card 
            className="cursor-pointer hover:border-primary/50 transition-colors"
            onClick={() => navigate("/challenges")}
          >
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-streak/20 flex items-center justify-center">
                <Flame className="w-6 h-6 text-streak" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold">Weekly Challenges</h3>
                <p className="text-sm text-muted-foreground">
                  Complete challenges for bonus rewards!
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="achievements" className="w-full">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="achievements" className="flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Badges</span>
            </TabsTrigger>
            <TabsTrigger value="shop" className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Shop</span>
            </TabsTrigger>
            <TabsTrigger value="themes" className="flex items-center gap-1">
              🎨
              <span className="hidden sm:inline">Themes</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="achievements" className="mt-4">
            <AchievementsTab />
          </TabsContent>

          <TabsContent value="shop" className="mt-4">
            <ShopTab />
          </TabsContent>

          <TabsContent value="themes" className="mt-4">
            <ThemesTab />
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Daily Reward Modal */}
      <DailyRewardModal
        isOpen={showDailyReward}
        onClose={() => {
          setShowDailyReward(false);
          setClaimedReward(null);
        }}
        onClaim={handleClaimReward}
        currentStreak={profile.current_streak}
        isLoading={claimDailyReward.isPending}
        claimedReward={claimedReward}
      />
    </AppLayout>
  );
}
