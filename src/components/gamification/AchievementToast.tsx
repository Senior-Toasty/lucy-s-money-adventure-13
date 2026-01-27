import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Sparkles, Star, Coins } from "lucide-react";

interface AchievementToastProps {
  achievement: {
    name: string;
    description: string;
    icon: string;
    rarity: string;
    xp_reward: number;
    coin_reward: number;
  } | null;
  onClose: () => void;
}

const rarityColors = {
  common: "from-gray-400 to-gray-500",
  uncommon: "from-green-400 to-green-600",
  rare: "from-blue-400 to-blue-600",
  epic: "from-purple-400 to-purple-600",
  legendary: "from-yellow-400 via-orange-400 to-red-500",
};

const rarityGlows = {
  common: "shadow-gray-400/30",
  uncommon: "shadow-green-400/40",
  rare: "shadow-blue-400/40",
  epic: "shadow-purple-400/50",
  legendary: "shadow-yellow-400/60",
};

export function AchievementToast({ achievement, onClose }: AchievementToastProps) {
  if (!achievement) return null;

  const rarity = achievement.rarity as keyof typeof rarityColors;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -100, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -50, scale: 0.9 }}
        transition={{ type: "spring", damping: 15, stiffness: 200 }}
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90vw] max-w-sm"
        onClick={onClose}
      >
        <motion.div
          className={cn(
            "relative overflow-hidden rounded-2xl border border-white/20 bg-card p-4 shadow-2xl cursor-pointer",
            rarityGlows[rarity]
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Confetti particles */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  background: `hsl(${Math.random() * 360}, 80%, 60%)`,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0],
                  y: [0, -30],
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.1,
                  repeat: Infinity,
                  repeatDelay: 2,
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-4">
            {/* Badge */}
            <motion.div
              className={cn(
                "relative w-16 h-16 rounded-2xl flex items-center justify-center text-3xl bg-gradient-to-br shadow-lg",
                rarityColors[rarity]
              )}
              initial={{ rotateY: 180 }}
              animate={{ rotateY: 0 }}
              transition={{ duration: 0.6, type: "spring" }}
            >
              {achievement.icon}
              <motion.div
                className="absolute -top-1 -right-1"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Sparkles className="w-5 h-5 text-yellow-300" />
              </motion.div>
            </motion.div>

            {/* Content */}
            <div className="flex-1">
              <motion.p
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xs text-muted-foreground uppercase tracking-wider"
              >
                🏆 Achievement Unlocked!
              </motion.p>
              <motion.h3
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="font-bold text-lg"
              >
                {achievement.name}
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="text-sm text-muted-foreground"
              >
                {achievement.description}
              </motion.p>

              {/* Rewards */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-3 mt-2"
              >
                <span className="flex items-center gap-1 text-xs text-xp font-medium">
                  <Star className="w-3 h-3" />
                  +{achievement.xp_reward} XP
                </span>
                <span className="flex items-center gap-1 text-xs text-coins font-medium">
                  <Coins className="w-3 h-3" />
                  +{achievement.coin_reward}
                </span>
              </motion.div>
            </div>
          </div>

          {/* Shimmer effect for legendary */}
          {rarity === "legendary" && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ["-200%", "200%"] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
