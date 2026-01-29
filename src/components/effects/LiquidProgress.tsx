import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface LiquidProgressProps {
  value: number;
  max?: number;
  height?: number;
  className?: string;
  showBubbles?: boolean;
  glowColor?: string;
  variant?: "xp" | "coins" | "streak" | "default";
}

const variantStyles = {
  xp: {
    gradient: "from-purple-500 via-violet-400 to-indigo-500",
    glow: "rgba(168, 85, 247, 0.5)",
    bubbleColor: "rgba(167, 139, 250, 0.6)",
  },
  coins: {
    gradient: "from-amber-400 via-yellow-400 to-orange-400",
    glow: "rgba(251, 191, 36, 0.5)",
    bubbleColor: "rgba(251, 191, 36, 0.6)",
  },
  streak: {
    gradient: "from-orange-500 via-red-500 to-pink-500",
    glow: "rgba(239, 68, 68, 0.5)",
    bubbleColor: "rgba(251, 146, 60, 0.6)",
  },
  default: {
    gradient: "from-primary via-secondary to-primary",
    glow: "hsl(var(--primary) / 0.5)",
    bubbleColor: "hsl(var(--primary) / 0.6)",
  },
};

export function LiquidProgress({
  value,
  max = 100,
  height = 16,
  className,
  showBubbles = true,
  variant = "default",
}: LiquidProgressProps) {
  const percentage = Math.min((value / max) * 100, 100);
  const styles = variantStyles[variant];
  
  // Smooth spring animation for the progress
  const springValue = useSpring(0, { stiffness: 100, damping: 30 });
  
  useEffect(() => {
    springValue.set(percentage);
  }, [percentage, springValue]);

  return (
    <div 
      className={cn(
        "relative overflow-hidden rounded-full bg-secondary/30",
        className
      )}
      style={{ height }}
    >
      {/* Glow effect behind */}
      <div
        className="absolute inset-0 blur-md opacity-50"
        style={{
          background: styles.glow,
          transform: `scaleX(${percentage / 100})`,
          transformOrigin: "left",
        }}
      />

      {/* Main liquid fill */}
      <motion.div
        className={cn(
          "absolute inset-y-0 left-0 rounded-full bg-gradient-to-r",
          styles.gradient
        )}
        style={{
          width: useTransform(springValue, (v) => `${v}%`),
          boxShadow: `0 0 20px ${styles.glow}`,
        }}
      >
        {/* Wave animation on top */}
        <svg
          className="absolute -top-1 -right-4 h-[calc(100%+8px)]"
          style={{ width: 40 }}
          viewBox="0 0 40 24"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M0,12 Q10,6 20,12 T40,12 L40,24 L0,24 Z"
            fill="currentColor"
            className="text-white/20"
            animate={{
              d: [
                "M0,12 Q10,6 20,12 T40,12 L40,24 L0,24 Z",
                "M0,12 Q10,18 20,12 T40,12 L40,24 L0,24 Z",
                "M0,12 Q10,6 20,12 T40,12 L40,24 L0,24 Z",
              ],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </svg>

        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />

        {/* Bubbles */}
        {showBubbles && percentage > 10 && (
          <>
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: 4 + Math.random() * 6,
                  height: 4 + Math.random() * 6,
                  background: styles.bubbleColor,
                  left: `${20 + Math.random() * 60}%`,
                  bottom: 2,
                }}
                animate={{
                  y: [0, -(height - 4)],
                  opacity: [0.8, 0],
                  scale: [1, 0.5],
                }}
                transition={{
                  duration: 1 + Math.random(),
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
              />
            ))}
          </>
        )}
      </motion.div>

      {/* Top shine */}
      <div 
        className="absolute top-0 left-0 right-0 h-[40%] bg-gradient-to-b from-white/20 to-transparent rounded-t-full"
      />
    </div>
  );
}

// XP Bar with level indicator
export function XpLiquidBar({
  level,
  currentXp,
  maxXp,
  title,
  showLevel = true,
  onLevelUp,
}: {
  level: number;
  currentXp: number;
  maxXp: number;
  title: string;
  showLevel?: boolean;
  onLevelUp?: () => void;
}) {
  const [prevLevel, setPrevLevel] = useState(level);
  const [showLevelUp, setShowLevelUp] = useState(false);

  useEffect(() => {
    if (level > prevLevel) {
      setShowLevelUp(true);
      onLevelUp?.();
      const timer = setTimeout(() => setShowLevelUp(false), 3000);
      setPrevLevel(level);
      return () => clearTimeout(timer);
    }
  }, [level, prevLevel, onLevelUp]);

  return (
    <div className="relative">
      <div className="flex items-center gap-3 mb-2">
        {showLevel && (
          <motion.div
            className="relative"
            animate={showLevelUp ? {
              scale: [1, 1.3, 1],
              rotate: [0, 10, -10, 0],
            } : {}}
            transition={{ duration: 0.5 }}
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <span className="text-lg font-bold text-white">{level}</span>
            </div>
            
            {/* Rotating star */}
            <motion.div
              className="absolute -top-1 -right-1 text-yellow-400"
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              ⭐
            </motion.div>

            {/* Level up particles */}
            {showLevelUp && (
              <>
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-yellow-400"
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{
                      x: Math.cos((i / 8) * Math.PI * 2) * 40,
                      y: Math.sin((i / 8) * Math.PI * 2) * 40,
                      opacity: 0,
                      scale: 0,
                    }}
                    transition={{ duration: 0.8 }}
                  />
                ))}
              </>
            )}
          </motion.div>
        )}

        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-sm">{title}</span>
            <span className="text-xs text-muted-foreground">
              {currentXp.toLocaleString()} / {maxXp.toLocaleString()} XP
            </span>
          </div>
          <LiquidProgress value={currentXp} max={maxXp} variant="xp" height={12} />
        </div>
      </div>
    </div>
  );
}
