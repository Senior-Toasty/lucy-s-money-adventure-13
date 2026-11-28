import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
}

interface ParticleSystemProps {
  type: "coins" | "xp" | "celebration" | "bubbles" | "sakura" | "gold" | "stars";
  active?: boolean;
  count?: number;
  className?: string;
}

const particleConfigs = {
  coins: {
    colors: ["#fbbf24", "#f59e0b", "#d97706"],
    emoji: "🪙",
    useEmoji: true,
  },
  xp: {
    colors: ["#a855f7", "#7c3aed", "#6366f1"],
    emoji: "✨",
    useEmoji: true,
  },
  celebration: {
    colors: ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"],
    emoji: "🎉",
    useEmoji: false,
  },
  bubbles: {
    colors: ["rgba(147, 197, 253, 0.6)", "rgba(96, 165, 250, 0.5)", "rgba(59, 130, 246, 0.4)"],
    emoji: "",
    useEmoji: false,
  },
  sakura: {
    colors: ["#fce7f3", "#fbcfe8", "#f9a8d4"],
    emoji: "🌸",
    useEmoji: true,
  },
  gold: {
    colors: ["#ffd700", "#ffb300", "#ff8c00"],
    emoji: "",
    useEmoji: false,
  },
  stars: {
    colors: ["#fef3c7", "#fde68a", "#fcd34d"],
    emoji: "⭐",
    useEmoji: true,
  },
};

export function ParticleSystem({ 
  type, 
  active = true, 
  count = 20,
  className = ""
}: ParticleSystemProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const reducedMotion = useReducedMotion();
  const config = particleConfigs[type];

  useEffect(() => {
    if (!active || reducedMotion) {
      setParticles([]);
      return;
    }

    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 10 + 5,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2,
      color: config.colors[Math.floor(Math.random() * config.colors.length)],
    }));

    setParticles(newParticles);
  }, [active, count, type, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      <AnimatePresence>
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute"
            style={{
              left: `${particle.x}%`,
              top: type === "sakura" || type === "bubbles" ? "-10%" : `${particle.y}%`,
              fontSize: config.useEmoji ? `${particle.size * 1.5}px` : undefined,
            }}
            initial={{ 
              opacity: 0, 
              scale: 0,
              y: type === "sakura" || type === "bubbles" ? 0 : 0
            }}
            animate={{ 
              opacity: [0, 1, 1, 0],
              scale: [0, 1, 1, 0.5],
              y: type === "sakura" || type === "bubbles" 
                ? ["0%", "120vh"] 
                : [0, -50, -100],
              x: type === "sakura" 
                ? [0, 30, -20, 40, 0]
                : type === "bubbles"
                ? [0, 10, -10, 5, 0]
                : 0,
              rotate: type === "sakura" ? [0, 180, 360] : 0,
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {config.useEmoji ? (
              config.emoji
            ) : (
              <div
                className="rounded-full"
                style={{
                  width: particle.size,
                  height: particle.size,
                  background: type === "gold" 
                    ? `radial-gradient(circle, ${particle.color}, transparent)`
                    : particle.color,
                  boxShadow: type === "gold" 
                    ? `0 0 ${particle.size * 2}px ${particle.color}`
                    : undefined,
                }}
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// Coin rain effect for achievements
export function CoinRain({ active = false }: { active: boolean }) {
  const reducedMotion = useReducedMotion();

  if (!active || reducedMotion) return null;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {Array.from({ length: 50 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-3xl"
              style={{ left: `${Math.random() * 100}%` }}
              initial={{ y: -50, opacity: 0, rotate: 0 }}
              animate={{
                y: "110vh",
                opacity: [0, 1, 1, 0],
                rotate: [0, 360, 720],
              }}
              transition={{
                duration: 2 + Math.random(),
                delay: Math.random() * 0.5,
                ease: "easeIn",
              }}
            >
              🪙
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Celebration burst effect
export function CelebrationBurst({ 
  active = false, 
  onComplete 
}: { 
  active: boolean; 
  onComplete?: () => void;
}) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!reducedMotion && active && onComplete) {
      const timer = setTimeout(onComplete, 2000);
      return () => clearTimeout(timer);
    }
  }, [active, onComplete, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Center burst */}
          {Array.from({ length: 30 }).map((_, i) => {
            const angle = (i / 30) * Math.PI * 2;
            const distance = 200 + Math.random() * 100;
            return (
              <motion.div
                key={i}
                className="absolute w-4 h-4 rounded-full"
                style={{
                  background: `hsl(${Math.random() * 360}, 80%, 60%)`,
                }}
                initial={{ x: 0, y: 0, scale: 0 }}
                animate={{
                  x: Math.cos(angle) * distance,
                  y: Math.sin(angle) * distance,
                  scale: [0, 1.5, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: 1,
                  ease: "easeOut",
                }}
              />
            );
          })}
          
          {/* Confetti */}
          {Array.from({ length: 50 }).map((_, i) => (
            <motion.div
              key={`confetti-${i}`}
              className="absolute"
              style={{
                width: 10 + Math.random() * 10,
                height: 10 + Math.random() * 10,
                background: `hsl(${Math.random() * 360}, 80%, 60%)`,
                borderRadius: Math.random() > 0.5 ? "50%" : "2px",
              }}
              initial={{ 
                x: 0, 
                y: 0, 
                rotate: 0,
                scale: 0 
              }}
              animate={{
                x: (Math.random() - 0.5) * 400,
                y: [0, -100, 300],
                rotate: Math.random() * 720,
                scale: [0, 1, 1, 0],
              }}
              transition={{
                duration: 2,
                ease: "easeOut",
              }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
