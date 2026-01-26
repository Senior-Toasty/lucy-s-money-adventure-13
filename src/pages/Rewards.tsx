import { useEffect } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useProfile } from "@/hooks/useProfile";
import { useAchievements } from "@/hooks/useAchievements";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LucyMascot } from "@/components/lucy/LucyMascot";
import { 
  Trophy,
  Flame,
  Coins,
  Star,
  Lock,
  Sparkles,
  ShoppingBag,
  Gift
} from "lucide-react";
import { cn } from "@/lib/utils";
import { THEMES, getStreakReward } from "@/lib/constants";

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

const rarityColors = {
  common: "from-gray-400 to-gray-500",
  uncommon: "from-green-400 to-green-600",
  rare: "from-blue-400 to-blue-600",
  epic: "from-purple-400 to-purple-600",
  legendary: "from-yellow-400 to-orange-500",
};

const rarityBgColors = {
  common: "bg-gray-500/10",
  uncommon: "bg-green-500/10",
  rare: "bg-blue-500/10",
  epic: "bg-purple-500/10",
  legendary: "bg-yellow-500/10 animate-pulse-glow",
};

export default function Rewards() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { profile, levelInfo, isLoading: profileLoading } = useProfile();
  const { 
    unlockedAchievements, 
    lockedAchievements, 
    totalUnlocked, 
    totalAchievements,
    progress: achievementProgress,
    isLoading: achievementsLoading 
  } = useAchievements();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  if (authLoading || profileLoading || achievementsLoading) {
    return (
      <AppLayout>
        <div className="p-4 space-y-4">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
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
  const unlockedThemes = THEMES.filter(t => t.unlocked || t.cost === 0);

  return (
    <AppLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-4 space-y-6 pb-28"
      >
        {/* Level Card */}
        <motion.div variants={itemVariants}>
          <Card className="bg-gradient-to-br from-xp/20 to-secondary/20 border-xp/30 overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-xp to-secondary flex items-center justify-center text-white font-display font-bold text-3xl shadow-lg">
                  {levelInfo?.level || 1}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Level</p>
                  <h2 className="text-xl font-bold">{levelInfo?.title || "Coin Collector"}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    <Progress 
                      value={levelInfo?.progress || 0} 
                      className="h-2 flex-1 [&>div]:bg-gradient-to-r [&>div]:from-xp [&>div]:to-secondary"
                    />
                    <span className="text-xs text-muted-foreground">
                      {levelInfo?.currentLevelXp.toLocaleString()} / {levelInfo?.xpForNextLevel.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Row */}
        <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3">
          <Card className="text-center">
            <CardContent className="p-4">
              <Flame className="w-6 h-6 mx-auto text-streak mb-2" />
              <p className="text-2xl font-bold text-streak">{profile.current_streak}</p>
              <p className="text-2xs text-muted-foreground">Day Streak</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Coins className="w-6 h-6 mx-auto text-coins mb-2" />
              <p className="text-2xl font-bold text-coins">{profile.coins}</p>
              <p className="text-2xs text-muted-foreground">Coins</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Trophy className="w-6 h-6 mx-auto text-primary mb-2" />
              <p className="text-2xl font-bold">{totalUnlocked}/{totalAchievements}</p>
              <p className="text-2xs text-muted-foreground">Badges</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Daily Reward */}
        <motion.div variants={itemVariants}>
          <Card className="border-2 border-dashed border-coins/50">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-coins/20 flex items-center justify-center">
                <Gift className="w-8 h-8 text-coins" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold">Daily Reward</h3>
                <p className="text-sm text-muted-foreground">
                  {profile.current_streak > 0 
                    ? `${streakReward.coins} coins + ${streakReward.xp} XP` 
                    : "Login daily to build your streak!"}
                </p>
                {"bonus" in streakReward && streakReward.bonus && (
                  <p className="text-xs text-coins font-medium mt-1">
                    + {streakReward.bonus}!
                  </p>
                )}
              </div>
              <Sparkles className="w-6 h-6 text-coins animate-pulse" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="achievements" className="w-full">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="achievements">Badges</TabsTrigger>
            <TabsTrigger value="shop">Shop</TabsTrigger>
            <TabsTrigger value="themes">Themes</TabsTrigger>
          </TabsList>

          {/* Achievements Tab */}
          <TabsContent value="achievements" className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Achievements</h3>
              <span className="text-sm text-muted-foreground">{achievementProgress}% complete</span>
            </div>
            <Progress value={achievementProgress} className="h-2" />

            {/* Unlocked */}
            {unlockedAchievements.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-success">✓ Unlocked ({unlockedAchievements.length})</p>
                <motion.div 
                  variants={containerVariants}
                  className="grid grid-cols-3 gap-3"
                >
                  {unlockedAchievements.map((achievement) => (
                    <motion.div key={achievement.id} variants={itemVariants}>
                      <Card className={cn(
                        "p-3 text-center cursor-pointer hover:shadow-md transition-all",
                        rarityBgColors[achievement.rarity]
                      )}>
                        <div className={cn(
                          "w-12 h-12 mx-auto rounded-full flex items-center justify-center text-2xl bg-gradient-to-br shadow-md",
                          rarityColors[achievement.rarity]
                        )}>
                          {achievement.icon}
                        </div>
                        <p className="text-xs font-medium mt-2 truncate">{achievement.name}</p>
                        <p className="text-2xs text-muted-foreground capitalize">{achievement.rarity}</p>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            )}

            {/* Locked */}
            {lockedAchievements.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">🔒 Locked ({lockedAchievements.length})</p>
                <motion.div 
                  variants={containerVariants}
                  className="grid grid-cols-3 gap-3"
                >
                  {lockedAchievements.slice(0, 9).map((achievement) => (
                    <motion.div key={achievement.id} variants={itemVariants}>
                      <Card className="p-3 text-center opacity-50">
                        <div className="w-12 h-12 mx-auto rounded-full flex items-center justify-center text-2xl bg-muted">
                          <Lock className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-xs font-medium mt-2 truncate">{achievement.name}</p>
                        <p className="text-2xs text-muted-foreground">{achievement.description.slice(0, 30)}...</p>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            )}
          </TabsContent>

          {/* Shop Tab */}
          <TabsContent value="shop" className="mt-4">
            <Card className="p-8 text-center">
              <ShoppingBag className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-bold mb-2">Shop Coming Soon!</h3>
              <p className="text-sm text-muted-foreground">
                Power-ups, upgrades, and exclusive items will be available here.
              </p>
            </Card>
          </TabsContent>

          {/* Themes Tab */}
          <TabsContent value="themes" className="mt-4 space-y-4">
            <motion.div 
              variants={containerVariants}
              className="grid grid-cols-2 gap-3"
            >
              {THEMES.map((theme) => (
                <motion.div key={theme.id} variants={itemVariants}>
                  <Card 
                    className={cn(
                      "p-4 text-center cursor-pointer transition-all",
                      profile.theme === theme.id && "ring-2 ring-primary",
                      !theme.unlocked && theme.cost > 0 && "opacity-50"
                    )}
                    onClick={() => {
                      if (theme.unlocked || theme.cost === 0) {
                        document.documentElement.className = theme.id === "classic-lucy" ? "" : `theme-${theme.id}`;
                      }
                    }}
                  >
                    <span className="text-4xl block">{theme.icon}</span>
                    <p className="font-medium mt-2">{theme.name}</p>
                    {!theme.unlocked && theme.cost > 0 ? (
                      <div className="flex items-center justify-center gap-1 text-coins mt-1">
                        <Lock className="w-3 h-3" />
                        <span className="text-xs">{theme.cost}</span>
                      </div>
                    ) : (
                      <p className="text-2xs text-success mt-1">✓ Unlocked</p>
                    )}
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </AppLayout>
  );
}
