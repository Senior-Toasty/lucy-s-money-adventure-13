import { motion, AnimatePresence } from "framer-motion";
import { Flame, Coins, Star, Gift, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getStreakReward } from "@/lib/constants";

interface DailyRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClaim: () => void;
  currentStreak: number;
  isLoading?: boolean;
  claimedReward?: {
    coins: number;
    xp: number;
    bonus: string | null;
    newStreak: number;
  } | null;
}

export function DailyRewardModal({ 
  isOpen, 
  onClose, 
  onClaim, 
  currentStreak, 
  isLoading,
  claimedReward 
}: DailyRewardModalProps) {
  if (!isOpen) return null;

  const nextStreak = currentStreak + 1;
  const reward = getStreakReward(nextStreak);
  const hasBonus = "bonus" in reward && reward.bonus;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
          transition={{ type: "spring", damping: 15 }}
          className="bg-card rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-primary/20"
          onClick={(e) => e.stopPropagation()}
        >
          {claimedReward ? (
            // Claimed state
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="relative mx-auto w-20 h-20 mb-4"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-streak to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Flame className="w-10 h-10 text-white" />
                </div>
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 rounded-full bg-streak"
                    style={{
                      left: "50%",
                      top: "50%",
                    }}
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{
                      x: Math.cos((i / 8) * Math.PI * 2) * 60,
                      y: Math.sin((i / 8) * Math.PI * 2) * 60,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                  />
                ))}
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-sm text-muted-foreground mb-1"
              >
                🔥 Day {claimedReward.newStreak} Streak!
              </motion.p>
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-2xl font-bold mb-4"
              >
                Reward Claimed!
              </motion.h2>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex items-center justify-center gap-4 mb-4"
              >
                <div className="flex items-center gap-2 text-coins">
                  <Coins className="w-5 h-5" />
                  <span className="font-bold">+{claimedReward.coins}</span>
                </div>
                <div className="flex items-center gap-2 text-xp">
                  <Star className="w-5 h-5" />
                  <span className="font-bold">+{claimedReward.xp} XP</span>
                </div>
              </motion.div>

              {claimedReward.bonus && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 }}
                  className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl p-3 mb-4"
                >
                  <p className="text-sm font-medium flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    Bonus: {claimedReward.bonus}
                  </p>
                </motion.div>
              )}

              <Button onClick={onClose} className="w-full">
                Awesome! 🎉
              </Button>
            </div>
          ) : (
            // Unclaimed state
            <div className="text-center">
              <motion.div
                animate={{ 
                  scale: [1, 1.05, 1],
                  rotate: [0, 3, -3, 0]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="relative mx-auto w-20 h-20 mb-4"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-coins to-yellow-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Gift className="w-10 h-10 text-white" />
                </div>
                <motion.div
                  className="absolute -top-1 -right-1"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-6 h-6 text-yellow-300" />
                </motion.div>
              </motion.div>

              <p className="text-sm text-muted-foreground mb-1">
                🔥 Day {nextStreak} Reward
              </p>
              <h2 className="text-2xl font-bold mb-2">Daily Reward</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Claim your daily reward to build your streak!
              </p>

              <div className="bg-muted/50 rounded-xl p-4 mb-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <Coins className="w-4 h-4 text-coins" />
                    Coins
                  </span>
                  <span className="font-bold text-coins">+{reward.coins}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <Star className="w-4 h-4 text-xp" />
                    Experience
                  </span>
                  <span className="font-bold text-xp">+{reward.xp} XP</span>
                </div>
                {hasBonus && (
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="flex items-center gap-2 text-sm">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      Bonus
                    </span>
                    <span className="font-bold text-purple-400">{reward.bonus}</span>
                  </div>
                )}
              </div>

              <Button 
                onClick={onClaim} 
                className="w-full bg-gradient-to-r from-coins to-yellow-600 hover:opacity-90"
                disabled={isLoading}
              >
                {isLoading ? "Claiming..." : "Claim Reward 🎁"}
              </Button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
