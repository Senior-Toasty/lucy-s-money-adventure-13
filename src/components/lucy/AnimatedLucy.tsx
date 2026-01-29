import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type LucyMood = "happy" | "excited" | "cool" | "cozy" | "elegant" | "playful" | "thinking" | "celebrating" | "love" | "proud" | "concerned" | "sleepy";

interface AnimatedLucyProps {
  mood?: LucyMood;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
  message?: string;
  showParticles?: boolean;
  onTap?: () => void;
}

const sizeClasses = {
  sm: { container: "w-12 h-12", text: "text-2xl", particles: 3 },
  md: { container: "w-16 h-16", text: "text-3xl", particles: 5 },
  lg: { container: "w-24 h-24", text: "text-5xl", particles: 7 },
  xl: { container: "w-32 h-32", text: "text-6xl", particles: 10 },
  "2xl": { container: "w-40 h-40", text: "text-7xl", particles: 12 },
};

const moodEmojis: Record<LucyMood, string> = {
  happy: "😊",
  excited: "🤩",
  cool: "😎",
  cozy: "🥰",
  elegant: "✨",
  playful: "😜",
  thinking: "🤔",
  celebrating: "🥳",
  love: "😍",
  proud: "🤗",
  concerned: "😅",
  sleepy: "😴",
};

export function AnimatedLucy({
  mood = "happy",
  size = "md",
  className,
  message,
  showParticles = false,
  onTap,
}: AnimatedLucyProps) {
  const { effects, currentTheme } = useTheme();
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentMood, setCurrentMood] = useState(mood);
  const sizeConfig = sizeClasses[size];

  // Sync mood from theme effects
  useEffect(() => {
    if (effects.lucyMood && !mood) {
      setCurrentMood(effects.lucyMood as LucyMood);
    }
  }, [effects.lucyMood, mood]);

  // Update mood when prop changes
  useEffect(() => {
    setCurrentMood(mood);
  }, [mood]);

  const handleTap = () => {
    setIsAnimating(true);
    setCurrentMood("celebrating");
    setTimeout(() => {
      setIsAnimating(false);
      setCurrentMood(mood);
    }, 1500);
    onTap?.();
  };

  // Animation variants based on mood
  const getIdleAnimation = () => {
    switch (currentMood) {
      case "excited":
      case "celebrating":
        return {
          y: [0, -15, 0],
          rotate: [0, -5, 5, 0],
          scale: [1, 1.1, 1],
        };
      case "thinking":
        return {
          rotate: [0, -8, 8, 0],
          y: [0, -3, 0],
        };
      case "sleepy":
        return {
          y: [0, 3, 0],
          rotate: [-2, 2, -2],
        };
      case "cool":
        return {
          y: [0, -5, 0],
          scale: [1, 1.02, 1],
        };
      case "love":
        return {
          scale: [1, 1.1, 1],
          rotate: [0, 3, -3, 0],
        };
      default:
        return {
          y: [0, -8, 0],
        };
    }
  };

  const getTransition = () => {
    switch (currentMood) {
      case "excited":
      case "celebrating":
        return { duration: 0.6, repeat: Infinity };
      case "sleepy":
        return { duration: 3, repeat: Infinity };
      case "thinking":
        return { duration: 2, repeat: Infinity };
      default:
        return { duration: 2.5, repeat: Infinity };
    }
  };

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      {/* Main Lucy container */}
      <motion.div
        className={cn(
          "relative flex items-center justify-center rounded-full cursor-pointer",
          sizeConfig.container
        )}
        style={{
          background: `linear-gradient(135deg, ${effects.primaryGlow}, ${effects.secondaryGlow})`,
          boxShadow: `0 0 ${effects.glowIntensity}px ${effects.primaryGlow}50, 0 10px 30px -10px rgba(0,0,0,0.3)`,
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ 
          scale: 1.1, 
          boxShadow: `0 0 ${effects.glowIntensity * 1.5}px ${effects.primaryGlow}70, 0 15px 40px -10px rgba(0,0,0,0.4)`,
        }}
        whileTap={{ scale: 0.95 }}
        onClick={handleTap}
      >
        {/* Outer glow ring */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            border: `2px solid ${effects.primaryGlow}40`,
          }}
          animate={{ 
            scale: [1, 1.15, 1],
            opacity: [0.5, 0.2, 0.5],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Inner rim */}
        <motion.div 
          className="absolute inset-1 rounded-full border-2 border-white/20"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Face with mood animation */}
        <motion.span
          className={cn("relative z-10 select-none", sizeConfig.text)}
          animate={getIdleAnimation()}
          transition={getTransition()}
        >
          {moodEmojis[currentMood]}
        </motion.span>

        {/* Shine effects */}
        <motion.div 
          className="absolute top-2 left-2 w-3 h-3 bg-white/60 rounded-full blur-sm"
          animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.div 
          className="absolute top-3 left-5 w-1.5 h-1.5 bg-white/40 rounded-full"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 0.3 }}
        />

        {/* Blush for happy moods */}
        {(currentMood === "happy" || currentMood === "love" || currentMood === "cozy") && (
          <>
            <motion.div 
              className="absolute w-4 h-2 bg-pink-400/30 rounded-full -translate-y-1 -translate-x-5"
              animate={{ opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.div 
              className="absolute w-4 h-2 bg-pink-400/30 rounded-full -translate-y-1 translate-x-5"
              animate={{ opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            />
          </>
        )}

        {/* Celebration particles */}
        <AnimatePresence>
          {(showParticles || isAnimating) && (
            <>
              {[...Array(sizeConfig.particles)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full"
                  style={{ 
                    background: i % 2 === 0 ? effects.primaryGlow : effects.accentGlow,
                    boxShadow: `0 0 6px ${i % 2 === 0 ? effects.primaryGlow : effects.accentGlow}`,
                  }}
                  initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                  animate={{ 
                    opacity: 0, 
                    scale: 1.5,
                    x: (Math.random() - 0.5) * 80,
                    y: -50 - Math.random() * 40,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ 
                    duration: 0.8, 
                    delay: i * 0.08,
                    repeat: Infinity,
                    repeatDelay: 1.5,
                  }}
                />
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Hearts for love mood */}
        <AnimatePresence>
          {currentMood === "love" && (
            <>
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute text-lg"
                  initial={{ opacity: 0, scale: 0, y: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.5],
                    y: -40 - i * 10,
                    x: (i - 1) * 20,
                  }}
                  transition={{ 
                    duration: 1.5, 
                    delay: i * 0.3,
                    repeat: Infinity,
                    repeatDelay: 0.5,
                  }}
                >
                  ❤️
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Stars for elegant mood */}
        <AnimatePresence>
          {currentMood === "elegant" && (
            <>
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute text-sm"
                  style={{
                    left: `${20 + i * 20}%`,
                    top: `${20 + (i % 2) * 60}%`,
                  }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0.5, 1, 0.5],
                    rotate: [0, 180],
                  }}
                  transition={{ 
                    duration: 2, 
                    delay: i * 0.5,
                    repeat: Infinity,
                  }}
                >
                  ✨
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Speech bubble */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="relative max-w-[220px] rounded-2xl rounded-tl-sm px-4 py-3 shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${effects.primaryGlow}15, ${effects.secondaryGlow}10)`,
              backdropFilter: "blur(10px)",
              border: `1px solid ${effects.primaryGlow}30`,
            }}
          >
            {/* Typing animation for message */}
            <motion.p 
              className="text-sm text-foreground leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {message}
            </motion.p>
            {/* Speech bubble arrow */}
            <div 
              className="absolute -top-2 left-4 w-3 h-3 rotate-45"
              style={{
                background: `linear-gradient(135deg, ${effects.primaryGlow}15, ${effects.secondaryGlow}10)`,
                borderLeft: `1px solid ${effects.primaryGlow}30`,
                borderTop: `1px solid ${effects.primaryGlow}30`,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
