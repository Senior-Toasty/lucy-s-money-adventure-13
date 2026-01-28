import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { useChallenges } from "@/hooks/useChallenges";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { LucyMascot } from "@/components/lucy/LucyMascot";
import { 
  Trophy,
  Clock,
  Sparkles,
  CheckCircle2,
  Target,
  Flame
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CHALLENGE_DEFINITIONS } from "@/lib/constants";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function Challenges() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { profile, isLoading: profileLoading } = useProfile();
  const { 
    activeChallenges, 
    completedChallenges, 
    claimReward, 
    isLoading: challengesLoading 
  } = useChallenges();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  if (authLoading || profileLoading || challengesLoading) {
    return (
      <AppLayout>
        <div className="p-4 space-y-4">
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </AppLayout>
    );
  }

  if (!profile) return null;

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  return (
    <AppLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-4 space-y-6 pb-28"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Weekly Challenges</h1>
            <p className="text-muted-foreground text-sm">Complete challenges for rewards!</p>
          </div>
          <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-full">
            <Trophy className="w-4 h-4 text-primary" />
            <span className="font-bold">{completedChallenges.length}</span>
          </div>
        </motion.div>

        {/* Active Challenges */}
        <motion.div variants={itemVariants}>
          <h2 className="font-bold text-lg mb-3 flex items-center gap-2">
            <Flame className="w-5 h-5 text-streak" />
            Active Challenges
          </h2>
          
          {activeChallenges.length === 0 ? (
            <Card className="p-6 text-center">
              <LucyMascot expression="thinking" size="md" className="mx-auto mb-3" />
              <p className="text-muted-foreground">No active challenges right now.</p>
              <p className="text-sm text-muted-foreground mt-1">New challenges appear every week!</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {activeChallenges.map((challenge) => {
                const definition = CHALLENGE_DEFINITIONS.find(d => d.id === challenge.challenge_id);
                if (!definition) return null;

                const daysLeft = getDaysRemaining(challenge.end_date);
                const progressPercent = challenge.target > 0 
                  ? Math.min((challenge.current_progress / challenge.target) * 100, 100) 
                  : 0;
                const isComplete = challenge.is_completed && !challenge.reward_claimed;

                return (
                  <motion.div
                    key={challenge.id}
                    whileHover={{ scale: 1.01 }}
                    className="group"
                  >
                    <Card className={cn(
                      "overflow-hidden transition-colors",
                      isComplete && "border-success/50 bg-success/5"
                    )}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center text-2xl",
                            isComplete ? "bg-success/20" : "bg-primary/10"
                          )}>
                            {definition.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold">{definition.name}</h3>
                              {isComplete && (
                                <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Complete!
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {definition.description}
                            </p>
                            
                            {!isComplete && (
                              <>
                                <div className="flex items-center justify-between text-sm mb-1">
                                  <span>{challenge.current_progress} / {challenge.target}</span>
                                  <span className="flex items-center gap-1 text-muted-foreground">
                                    <Clock className="w-3 h-3" />
                                    {daysLeft}d left
                                  </span>
                                </div>
                                <Progress value={progressPercent} className="h-2" />
                              </>
                            )}

                            {/* Rewards */}
                            <div className="flex items-center gap-3 mt-3">
                              <span className="flex items-center gap-1 text-sm">
                                <Sparkles className="w-4 h-4 text-xp" />
                                {definition.xpReward} XP
                              </span>
                              <span className="flex items-center gap-1 text-sm">
                                🪙 {definition.coinReward}
                              </span>
                            </div>

                            {isComplete && (
                              <Button
                                className="w-full mt-3"
                                onClick={() => claimReward.mutate(challenge.id)}
                                disabled={claimReward.isPending}
                              >
                                <Sparkles className="w-4 h-4 mr-2" />
                                Claim Reward
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Completed Challenges */}
        {completedChallenges.length > 0 && (
          <motion.div variants={itemVariants}>
            <h2 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-coins" />
              Completed This Week
            </h2>
            <div className="space-y-2">
              {completedChallenges.map((challenge) => {
                const definition = CHALLENGE_DEFINITIONS.find(d => d.id === challenge.challenge_id);
                if (!definition) return null;

                return (
                  <Card key={challenge.id} className="bg-muted/30">
                    <CardContent className="p-3 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-success/20 flex items-center justify-center text-lg">
                        {definition.icon}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{definition.name}</p>
                        <p className="text-xs text-muted-foreground">
                          +{definition.xpReward} XP, +{definition.coinReward} coins
                        </p>
                      </div>
                      <CheckCircle2 className="w-5 h-5 text-success" />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Available Challenges Preview */}
        <motion.div variants={itemVariants}>
          <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <LucyMascot expression="excited" size="sm" animate={false} />
                <div>
                  <h3 className="font-bold mb-1">Pro Tip! 💡</h3>
                  <p className="text-sm text-muted-foreground">
                    Complete challenges to earn bonus XP and coins. New challenges reset every Monday!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Challenge Types Preview */}
        <motion.div variants={itemVariants}>
          <h2 className="font-bold text-lg mb-3 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Challenge Types
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {CHALLENGE_DEFINITIONS.slice(0, 4).map((def) => (
              <Card key={def.id} className="bg-card/50">
                <CardContent className="p-3 text-center">
                  <span className="text-2xl mb-1 block">{def.icon}</span>
                  <p className="text-xs font-medium">{def.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}
