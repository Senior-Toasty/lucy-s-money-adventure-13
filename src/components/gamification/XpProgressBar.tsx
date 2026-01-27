import { motion } from "framer-motion";
import { Star, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface XpProgressBarProps {
  level: number;
  title: string;
  currentXp: number;
  xpForNextLevel: number;
  progress: number;
  compact?: boolean;
  showXpGain?: number;
}

export function XpProgressBar({
  level,
  title,
  currentXp,
  xpForNextLevel,
  progress,
  compact = false,
  showXpGain,
}: XpProgressBarProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-xp to-secondary flex items-center justify-center text-white text-sm font-bold shadow-md">
          {level}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium">{title}</span>
            <span className="text-muted-foreground">
              {currentXp.toLocaleString()}/{xpForNextLevel.toLocaleString()}
            </span>
          </div>
          <div className="h-2 bg-secondary/50 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-xp to-secondary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
        {showXpGain && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-1 text-xp text-xs font-bold"
          >
            <TrendingUp className="w-3 h-3" />
            +{showXpGain}
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <motion.div
      className="p-4 rounded-2xl bg-gradient-to-br from-xp/10 to-secondary/10 border border-xp/20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center gap-4">
        {/* Level Badge */}
        <motion.div
          className="relative"
          whileHover={{ scale: 1.05 }}
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-xp to-secondary flex items-center justify-center shadow-lg">
            <span className="text-2xl font-bold text-white font-display">{level}</span>
          </div>
          <motion.div
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-yellow-400 flex items-center justify-center"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <Star className="w-3 h-3 text-yellow-900" />
          </motion.div>
        </motion.div>

        {/* Progress Info */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-lg">{title}</h3>
            <span className="text-sm text-muted-foreground">
              Level {level}
            </span>
          </div>
          
          {/* Progress Bar */}
          <div className="relative h-4 bg-secondary/30 rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-xp via-secondary to-xp rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ["-200%", "200%"] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          </div>
          
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-muted-foreground">
              {currentXp.toLocaleString()} / {xpForNextLevel.toLocaleString()} XP
            </span>
            <span className="text-xs text-xp font-medium">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* XP Gain Animation */}
        {showXpGain && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -20 }}
            className="absolute -top-2 right-4 px-3 py-1 rounded-full bg-xp text-white text-sm font-bold shadow-lg"
          >
            +{showXpGain} XP
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
