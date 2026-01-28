import { useEffect } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { LucyMascot } from "@/components/lucy/LucyMascot";
import { useProfile } from "@/hooks/useProfile";
import { useTransactions } from "@/hooks/useTransactions";
import { useBudgets } from "@/hooks/useBudgets";
import { useGoals } from "@/hooks/useGoals";
import { useCategories } from "@/hooks/useCategories";
import { useAuth } from "@/hooks/useAuth";
import { useDailyRewards } from "@/hooks/useDailyRewards";
import { useAchievementChecker } from "@/hooks/useAchievementChecker";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { StreakDisplay } from "@/components/gamification/StreakDisplay";
import { CoinBalance } from "@/components/gamification/CoinBalance";
import { 
  TrendingUp, 
  TrendingDown, 
  Target,
  ChevronRight,
  Sparkles,
  Gift,
  Settings,
  Flame
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getRandomMessage } from "@/lib/constants";
import { CURRENCIES } from "@/lib/constants";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { profile, isLoading: profileLoading, levelInfo } = useProfile();
  const { totalIncome, totalExpenses, balance, transactions } = useTransactions();
  const { budgets, nearBudget, overBudget } = useBudgets();
  const { activeGoals } = useGoals();
  const { categories, initializeCategories } = useCategories();
  const { canClaim } = useDailyRewards();
  const { checkAndUnlockAchievements } = useAchievementChecker();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Initialize categories on first load
  useEffect(() => {
    if (profile && categories.length === 0) {
      initializeCategories.mutate();
    }
  }, [profile, categories.length]);

  // Check achievements on load and when data changes
  useEffect(() => {
    if (profile && transactions.length > 0) {
      checkAndUnlockAchievements.mutate();
    }
  }, [profile, categories.length]);

  // Redirect to onboarding if not completed
  useEffect(() => {
    if (profile && !profile.onboarding_completed) {
      navigate("/onboarding");
    }
  }, [profile, navigate]);

  if (authLoading || profileLoading) {
    return (
      <AppLayout>
        <div className="p-4 space-y-4">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </AppLayout>
    );
  }

  if (!profile) return null;

  const currency = CURRENCIES.find(c => c.code === profile.currency) || CURRENCIES[0];
  const greeting = getGreeting();
  const lucyMessage = getLucyMessage();

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }

  function getLucyMessage() {
    if (profile.current_streak > 0) {
      return getRandomMessage("streak", { streak: profile.current_streak });
    }
    if (overBudget.length > 0) {
      return getRandomMessage("overBudget");
    }
    if (nearBudget.length > 0) {
      return "You're getting close to some budget limits! 👀";
    }
    return getRandomMessage("welcome");
  }

  function getLucyExpression() {
    if (overBudget.length > 0) return "concerned";
    if (profile.current_streak >= 7) return "celebrating";
    if (balance > 0) return "happy";
    return "thinking";
  }

  return (
    <AppLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-4 space-y-6"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <LucyMascot 
              expression={getLucyExpression()} 
              size="md"
            />
            <div>
              <p className="text-muted-foreground text-sm">{greeting}</p>
              <h1 className="text-2xl font-display font-bold">
                {profile.display_name || "Friend"}! 👋
              </h1>
            </div>
          </div>
          
          {/* Streak & Coins */}
          <div className="flex items-center gap-2">
            <StreakDisplay
              currentStreak={profile.current_streak}
              longestStreak={profile.longest_streak}
              compact
              onClick={() => navigate("/rewards")}
            />
            <CoinBalance 
              coins={profile.coins} 
              compact 
              onClick={() => navigate("/rewards")}
            />
            <button
              onClick={() => navigate("/settings")}
              className="w-9 h-9 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors"
            >
              <Settings className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </motion.div>

        {/* Daily Reward Banner */}
        {canClaim && (
          <motion.div 
            variants={itemVariants}
            onClick={() => navigate("/rewards")}
            className="cursor-pointer"
          >
            <Card className="bg-gradient-to-r from-coins/20 to-yellow-500/20 border-coins/30 hover:border-coins/50 transition-colors">
              <CardContent className="p-3 flex items-center gap-3">
                <motion.div
                  animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-10 h-10 rounded-xl bg-coins/20 flex items-center justify-center"
                >
                  <Gift className="w-5 h-5 text-coins" />
                </motion.div>
                <div className="flex-1">
                  <p className="font-bold text-sm">Daily reward available!</p>
                  <p className="text-xs text-muted-foreground">Tap to claim your streak bonus</p>
                </div>
                <Sparkles className="w-5 h-5 text-coins animate-pulse" />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Lucy's Message */}
        <motion.div 
          variants={itemVariants}
          className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl p-4 border border-primary/20"
        >
          <p className="text-sm">{lucyMessage}</p>
        </motion.div>

        {/* Level Progress */}
        {levelInfo && (
          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-xp to-secondary flex items-center justify-center text-white font-bold text-sm">
                      {levelInfo.level}
                    </div>
                    <div>
                      <p className="font-semibold">{levelInfo.title}</p>
                      <p className="text-2xs text-muted-foreground">
                        {levelInfo.currentLevelXp.toLocaleString()} / {levelInfo.xpForNextLevel.toLocaleString()} XP
                      </p>
                    </div>
                  </div>
                  <Sparkles className="w-5 h-5 text-xp" />
                </div>
                <Progress 
                  value={levelInfo.progress} 
                  className="h-2 bg-muted [&>div]:bg-gradient-to-r [&>div]:from-xp [&>div]:to-secondary"
                />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Balance Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-success mb-2">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-medium">Income</span>
              </div>
              <p className="text-2xl font-bold text-success">
                {currency.symbol}{totalIncome.toLocaleString()}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-destructive mb-2">
                <TrendingDown className="w-4 h-4" />
                <span className="text-sm font-medium">Expenses</span>
              </div>
              <p className="text-2xl font-bold text-destructive">
                {currency.symbol}{totalExpenses.toLocaleString()}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Balance */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardContent className="p-4">
              <p className="text-muted-foreground text-sm mb-1">Current Balance</p>
              <p className={cn(
                "text-3xl font-bold",
                balance >= 0 ? "text-success" : "text-destructive"
              )}>
                {balance >= 0 ? "+" : ""}{currency.symbol}{balance.toLocaleString()}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Active Goals Preview */}
        {activeGoals.length > 0 && (
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Active Goals
                </CardTitle>
                <button 
                  onClick={() => navigate("/goals")}
                  className="text-sm text-muted-foreground hover:text-primary flex items-center"
                >
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeGoals.slice(0, 2).map((goal) => {
                  const progress = (Number(goal.current_amount) / Number(goal.target_amount)) * 100;
                  return (
                    <div key={goal.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{goal.icon}</span>
                          <span className="font-medium text-sm">{goal.name}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {Math.round(progress)}%
                        </span>
                      </div>
                      <Progress 
                        value={progress} 
                        className="h-2"
                        style={{ 
                          ['--progress-color' as string]: goal.color 
                        }}
                      />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Recent Transactions */}
        {transactions.length > 0 && (
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <CardTitle className="text-lg">Recent Activity</CardTitle>
                <button 
                  onClick={() => navigate("/transactions")}
                  className="text-sm text-muted-foreground hover:text-primary flex items-center"
                >
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </CardHeader>
              <CardContent className="space-y-2">
                {transactions.slice(0, 3).map((tx) => (
                  <div 
                    key={tx.id} 
                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                        style={{ 
                          backgroundColor: tx.category?.color ? `${tx.category.color}20` : undefined 
                        }}
                      >
                        {tx.category?.icon || (tx.type === "income" ? "💰" : "💸")}
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {tx.description || tx.category?.name || (tx.type === "income" ? "Income" : "Expense")}
                        </p>
                        <p className="text-2xs text-muted-foreground">
                          {new Date(tx.transaction_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <p className={cn(
                      "font-bold",
                      tx.type === "income" ? "text-success" : "text-destructive"
                    )}>
                      {tx.type === "income" ? "+" : "-"}{currency.symbol}{Number(tx.amount).toLocaleString()}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Empty State */}
        {transactions.length === 0 && (
          <motion.div variants={itemVariants}>
            <Card className="p-8 text-center">
              <LucyMascot expression="excited" size="lg" className="mx-auto mb-4" />
              <h3 className="text-lg font-bold mb-2">Ready to start tracking?</h3>
              <p className="text-muted-foreground text-sm">
                Tap the + button to add your first transaction and earn XP!
              </p>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </AppLayout>
  );
}
