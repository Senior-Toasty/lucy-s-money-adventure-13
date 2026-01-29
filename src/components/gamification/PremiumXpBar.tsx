import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { Star, Sparkles, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface PremiumXpBarProps {
  level: number;
  title: string;
  currentXp: number;
  xpForNextLevel: number;
  progress: number;
  compact?: boolean;
  showXpGain?: number;
  onLevelUp?: () => void;
}

export function PremiumXpBar({
  level,
  title,
  currentXp,
  xpForNextLevel,
  progress,
  compact = false,
  showXpGain,
  onLevelUp,
}: PremiumXpBarProps) {
  const { effects, triggerCelebration } = useTheme();
  const [prevProgress, setPrevProgress] = useState(progress);
  const [isLevelingUp, setIsLevelingUp] = useState(false);
  const [floatingXp, setFloatingXp] = useState<number | null>(null);

  // Detect level up
  useEffect(() => {
    if (progress < prevProgress && prevProgress > 90) {
      setIsLevelingUp(true);
      triggerCelebration("levelUp");
      onLevelUp?.();
      setTimeout(() => setIsLevelingUp(false), 2000);
    }
    setPrevProgress(progress);
  }, [progress]);

  // Show floating XP
  useEffect(() => {
    if (showXpGain) {
      setFloatingXp(showXpGain);
      setTimeout(() => setFloatingXp(null), 1500);
    }
  }, [showXpGain]);

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <motion.div 
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${effects.primaryGlow}, ${effects.secondaryGlow})`,
            boxShadow: `0 0 15px ${effects.primaryGlow}50`,
          }}
          whileHover={{ scale: 1.1 }}
        >
          {level}
        </motion.div>
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium">{title}</span>
            <span className="text-muted-foreground">
              {currentXp.toLocaleString()}/{xpForNextLevel.toLocaleString()}
            </span>
          </div>
          <div className="relative h-2 bg-secondary/30 rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background: `linear-gradient(90deg, ${effects.primaryGlow}, ${effects.secondaryGlow})`,
                boxShadow: `0 0 10px ${effects.primaryGlow}`,
              }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
            {/* Shimmer */}
            <motion.div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
              }}
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          </div>
        </div>
        
        {/* Floating XP indicator */}
        <AnimatePresence>
          {floatingXp && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex items-center gap-1 text-xs font-bold"
              style={{ color: effects.primaryGlow }}
            >
              <TrendingUp className="w-3 h-3" />
              +{floatingXp}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <motion.div
      className="relative p-4 rounded-2xl overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${effects.primaryGlow}15, ${effects.secondaryGlow}15)`,
        border: `1px solid ${effects.primaryGlow}30`,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Background glow effect */}
      <div 
        className="absolute inset-0 opacity-20 blur-2xl"
        style={{
          background: `radial-gradient(circle at 30% 50%, ${effects.primaryGlow}, transparent 50%)`,
        }}
      />

      <div className="relative flex items-center gap-4">
        {/* Level Badge */}
        <motion.div
          className="relative"
          whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}
          animate={isLevelingUp ? { 
            scale: [1, 1.3, 1],
            rotate: [0, -10, 10, 0],
          } : undefined}
        >
          <motion.div
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${effects.primaryGlow}, ${effects.secondaryGlow})`,
              boxShadow: `0 0 30px ${effects.primaryGlow}50`,
            }}
          >
            <span className="text-2xl font-bold text-white font-display">{level}</span>
          </motion.div>
          
          {/* Orbiting star */}
          <motion.div
            className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, #fbbf24, #f59e0b)`,
              boxShadow: "0 0 10px #fbbf24",
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <Star className="w-3 h-3 text-yellow-900" />
          </motion.div>

          {/* Pulse ring on level up */}
          <AnimatePresence>
            {isLevelingUp && (
              <motion.div
                className="absolute inset-0 rounded-2xl"
                style={{ border: `3px solid ${effects.primaryGlow}` }}
                initial={{ scale: 1, opacity: 1 }}
                animate={{ scale: 2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Progress Info */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-lg">{title}</h3>
            <span className="text-sm text-muted-foreground">
              Level {level}
            </span>
          </div>
          
          {/* Premium Progress Bar */}
          <div className="relative h-5 rounded-full overflow-hidden"
            style={{
              background: `${effects.primaryGlow}20`,
              boxShadow: `inset 0 2px 4px rgba(0,0,0,0.1)`,
            }}
          >
            {/* Liquid fill effect */}
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background: `linear-gradient(90deg, ${effects.primaryGlow}, ${effects.secondaryGlow}, ${effects.primaryGlow})`,
                backgroundSize: "200% 100%",
              }}
              initial={{ width: 0 }}
              animate={{ 
                width: `${progress}%`,
                backgroundPosition: ["0% 50%", "100% 50%"],
              }}
              transition={{ 
                width: { duration: 0.8, ease: "easeOut" },
                backgroundPosition: { duration: 3, repeat: Infinity, ease: "linear" },
              }}
            />
            
            {/* Wave effect */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10 Q25 0 50 10 T100 10 T150 10 T200 10 V20 H0 Z' fill='rgba(255,255,255,0.1)'/%3E%3C/svg%3E")`,
                backgroundSize: "100px 100%",
              }}
              animate={{ backgroundPositionX: ["0px", "-100px"] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
            
            {/* Shimmer overlay */}
            <motion.div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
              }}
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
            />
            
            {/* Bubble effects */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-white/40"
                style={{ left: `${10 + i * 20}%` }}
                animate={{
                  y: [0, -8, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
              />
            ))}
          </div>
          
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-muted-foreground">
              {currentXp.toLocaleString()} / {xpForNextLevel.toLocaleString()} XP
            </span>
            <span 
              className="text-xs font-medium"
              style={{ color: effects.primaryGlow }}
            >
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* Floating XP indicator */}
        <AnimatePresence>
          {floatingXp && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, y: -30 }}
              className="absolute -top-2 right-4 px-4 py-2 rounded-full text-white font-bold shadow-xl"
              style={{
                background: `linear-gradient(135deg, ${effects.primaryGlow}, ${effects.secondaryGlow})`,
                boxShadow: `0 0 20px ${effects.primaryGlow}60`,
              }}
            >
              <div className="flex items-center gap-1">
                <Sparkles className="w-4 h-4" />
                +{floatingXp} XP
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
