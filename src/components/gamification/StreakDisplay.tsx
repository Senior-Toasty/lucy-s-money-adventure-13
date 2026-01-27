import { motion } from "framer-motion";
import { Flame, Snowflake } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakDisplayProps {
  currentStreak: number;
  longestStreak: number;
  hasFreezeAvailable?: boolean;
  compact?: boolean;
  onClick?: () => void;
}

export function StreakDisplay({ 
  currentStreak, 
  longestStreak, 
  hasFreezeAvailable = false,
  compact = false,
  onClick 
}: StreakDisplayProps) {
  // Calculate flame intensity based on streak
  const getFlameIntensity = () => {
    if (currentStreak >= 100) return "legendary";
    if (currentStreak >= 30) return "epic";
    if (currentStreak >= 14) return "rare";
    if (currentStreak >= 7) return "uncommon";
    if (currentStreak >= 3) return "common";
    return "cold";
  };

  const intensity = getFlameIntensity();

  const flameColors = {
    cold: "text-gray-400",
    common: "text-orange-400",
    uncommon: "text-orange-500",
    rare: "text-streak",
    epic: "text-red-500",
    legendary: "text-yellow-400",
  };

  const glowStyles = {
    cold: "",
    common: "drop-shadow-[0_0_8px_rgba(251,146,60,0.3)]",
    uncommon: "drop-shadow-[0_0_10px_rgba(249,115,22,0.4)]",
    rare: "drop-shadow-[0_0_12px_rgba(239,68,68,0.5)]",
    epic: "drop-shadow-[0_0_15px_rgba(220,38,38,0.6)]",
    legendary: "drop-shadow-[0_0_20px_rgba(250,204,21,0.7)]",
  };

  if (compact) {
    return (
      <motion.button
        onClick={onClick}
        className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-streak/10 hover:bg-streak/20 transition-colors"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          animate={intensity !== "cold" ? { 
            scale: [1, 1.2, 1],
            rotate: [0, 5, -5, 0]
          } : {}}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <Flame className={cn("w-4 h-4", flameColors[intensity], glowStyles[intensity])} />
        </motion.div>
        <span className="text-sm font-bold text-streak">{currentStreak}</span>
      </motion.button>
    );
  }

  return (
    <motion.button
      onClick={onClick}
      className="relative p-4 rounded-2xl bg-gradient-to-br from-streak/20 to-orange-500/10 border border-streak/30 hover:border-streak/50 transition-colors"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center gap-4">
        {/* Flame Icon */}
        <motion.div
          className="relative"
          animate={intensity !== "cold" ? {
            scale: [1, 1.15, 1],
            rotate: [0, 8, -8, 0],
          } : {}}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <Flame className={cn("w-12 h-12", flameColors[intensity], glowStyles[intensity])} />
          
          {/* Particle effects for high streaks */}
          {intensity === "epic" || intensity === "legendary" ? (
            <>
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute left-1/2 bottom-0 w-1.5 h-1.5 rounded-full bg-orange-400"
                  animate={{
                    y: [-5, -30],
                    x: [(i - 1) * 5, (i - 1) * 10],
                    opacity: [1, 0],
                    scale: [1, 0.5],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </>
          ) : null}
        </motion.div>

        {/* Content */}
        <div className="text-left">
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold text-streak">{currentStreak}</span>
            <span className="text-sm text-muted-foreground">day streak</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Best: {longestStreak} days
          </p>
        </div>

        {/* Freeze indicator */}
        {hasFreezeAvailable && (
          <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-xs">
            <Snowflake className="w-3 h-3" />
            <span>Freeze</span>
          </div>
        )}
      </div>
    </motion.button>
  );
}
