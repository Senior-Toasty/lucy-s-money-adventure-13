import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Sparkles, Star, Coins, Trophy, Gem, Crown, Zap } from "lucide-react";
import { useState, useEffect } from "react";

interface AchievementData {
  name: string;
  description: string;
  icon: string;
  rarity: string;
  xp_reward: number;
  coin_reward: number;
}

interface PremiumAchievementToastProps {
  achievement: AchievementData | null;
  onClose: () => void;
}

const rarityConfig = {
  common: {
    gradient: "from-gray-400 via-gray-500 to-gray-600",
    glow: "rgba(156, 163, 175, 0.5)",
    border: "border-gray-400/50",
    text: "text-gray-300",
    particles: 8,
    icon: Trophy,
  },
  uncommon: {
    gradient: "from-green-400 via-emerald-500 to-teal-600",
    glow: "rgba(52, 211, 153, 0.5)",
    border: "border-green-400/50",
    text: "text-green-300",
    particles: 12,
    icon: Star,
  },
  rare: {
    gradient: "from-blue-400 via-indigo-500 to-purple-600",
    glow: "rgba(99, 102, 241, 0.5)",
    border: "border-blue-400/50",
    text: "text-blue-300",
    particles: 16,
    icon: Gem,
  },
  epic: {
    gradient: "from-purple-400 via-fuchsia-500 to-pink-600",
    glow: "rgba(192, 132, 252, 0.6)",
    border: "border-purple-400/50",
    text: "text-purple-300",
    particles: 20,
    icon: Zap,
  },
  legendary: {
    gradient: "from-yellow-400 via-amber-500 to-orange-600",
    glow: "rgba(251, 191, 36, 0.7)",
    border: "border-yellow-400/50",
    text: "text-yellow-300",
    particles: 30,
    icon: Crown,
  },
};

export function PremiumAchievementToast({ achievement, onClose }: PremiumAchievementToastProps) {
  const [showParticles, setShowParticles] = useState(false);

  useEffect(() => {
    if (achievement) {
      setShowParticles(true);
      const timer = setTimeout(() => setShowParticles(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [achievement]);

  if (!achievement) return null;

  const rarity = (achievement.rarity as keyof typeof rarityConfig) || "common";
  const config = rarityConfig[rarity];
  const RarityIcon = config.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -100, scale: 0.5, rotateX: 90 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        exit={{ opacity: 0, y: -50, scale: 0.8 }}
        transition={{ type: "spring", damping: 15, stiffness: 200 }}
        className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-md"
        onClick={onClose}
      >
        <motion.div
          className={cn(
            "relative overflow-hidden rounded-3xl p-5 cursor-pointer",
            "bg-gradient-to-br from-black/80 via-gray-900/80 to-black/80",
            "backdrop-blur-xl",
            config.border,
            "border-2"
          )}
          style={{
            boxShadow: `0 0 40px ${config.glow}, 0 0 80px ${config.glow}`,
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Background gradient pulse */}
          <motion.div
            className={cn("absolute inset-0 bg-gradient-to-br opacity-20", config.gradient)}
            animate={{
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          {/* Particle explosion for legendary/epic */}
          {showParticles && (rarity === "legendary" || rarity === "epic") && (
            <>
              {[...Array(config.particles)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full"
                  style={{
                    background: `linear-gradient(135deg, ${rarity === "legendary" ? "#fbbf24" : "#a855f7"}, ${rarity === "legendary" ? "#f59e0b" : "#ec4899"})`,
                  }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{
                    x: Math.cos((i / config.particles) * Math.PI * 2) * 150,
                    y: Math.sin((i / config.particles) * Math.PI * 2) * 150,
                    opacity: 0,
                    scale: 0,
                  }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              ))}
            </>
          )}

          {/* Shimmer effect for legendary */}
          {rarity === "legendary" && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-400/30 to-transparent"
              animate={{ x: ["-200%", "200%"] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}

          <div className="relative flex items-center gap-4">
            {/* Achievement Badge */}
            <motion.div
              className="relative"
              initial={{ rotateY: 180, scale: 0 }}
              animate={{ rotateY: 0, scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
            >
              {/* Glow ring */}
              <motion.div
                className={cn("absolute -inset-2 rounded-2xl bg-gradient-to-br", config.gradient)}
                animate={{
                  opacity: [0.5, 1, 0.5],
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{ filter: "blur(8px)" }}
              />

              {/* Badge */}
              <div
                className={cn(
                  "relative w-16 h-16 rounded-2xl flex items-center justify-center text-4xl",
                  "bg-gradient-to-br shadow-lg",
                  config.gradient
                )}
              >
                {achievement.icon}
              </div>

              {/* Rarity icon */}
              <motion.div
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-black/80 flex items-center justify-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 }}
              >
                <RarityIcon className={cn("w-4 h-4", config.text)} />
              </motion.div>
            </motion.div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <p className={cn("text-xs uppercase tracking-wider mb-1 flex items-center gap-1", config.text)}>
                  <Sparkles className="w-3 h-3" />
                  {rarity.toUpperCase()} ACHIEVEMENT
                </p>
              </motion.div>

              <motion.h3
                className="font-bold text-lg text-white truncate"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                {achievement.name}
              </motion.h3>

              <motion.p
                className="text-sm text-gray-400 truncate"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                {achievement.description}
              </motion.p>

              {/* Rewards */}
              <motion.div
                className="flex items-center gap-3 mt-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <span className="flex items-center gap-1 text-xs font-bold text-purple-400">
                  <Star className="w-3 h-3 fill-purple-400" />
                  +{achievement.xp_reward} XP
                </span>
                <span className="flex items-center gap-1 text-xs font-bold text-amber-400">
                  <Coins className="w-3 h-3" />
                  +{achievement.coin_reward}
                </span>
              </motion.div>
            </div>
          </div>

          {/* Progress bar at bottom */}
          <motion.div
            className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent"
            initial={{ width: "100%" }}
            animate={{ width: "0%" }}
            transition={{ duration: 5, ease: "linear" }}
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
