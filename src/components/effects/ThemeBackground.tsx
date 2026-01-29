import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { useEffect, useState, useMemo } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
  opacity: number;
}

// Particle configurations per type
const particleConfigs = {
  gold: {
    colors: ["#ffd700", "#ffb300", "#ff8c00", "#ffa500"],
    shapes: ["circle", "sparkle"],
    sizeRange: [4, 12],
    movement: "float-up",
  },
  stars: {
    colors: ["#fef3c7", "#fde68a", "#fcd34d", "#fbbf24"],
    shapes: ["star"],
    sizeRange: [8, 16],
    movement: "twinkle",
  },
  sakura: {
    colors: ["#fce7f3", "#fbcfe8", "#f9a8d4", "#f472b6"],
    shapes: ["petal"],
    sizeRange: [10, 20],
    movement: "fall-sway",
  },
  bubbles: {
    colors: ["rgba(147, 197, 253, 0.6)", "rgba(96, 165, 250, 0.5)", "rgba(59, 130, 246, 0.4)"],
    shapes: ["circle"],
    sizeRange: [8, 24],
    movement: "float-up-slow",
  },
  neon: {
    colors: ["#ff0080", "#00ff80", "#8000ff", "#00ffff", "#ff00ff"],
    shapes: ["line", "dot"],
    sizeRange: [2, 6],
    movement: "pulse-random",
  },
  snow: {
    colors: ["#ffffff", "#f0f9ff", "#e0f2fe"],
    shapes: ["circle", "flake"],
    sizeRange: [4, 10],
    movement: "fall-gentle",
  },
  hearts: {
    colors: ["#fecaca", "#fca5a5", "#f87171", "#ec4899"],
    shapes: ["heart"],
    sizeRange: [12, 20],
    movement: "float-up",
  },
  coins: {
    colors: ["#fbbf24", "#f59e0b", "#d97706"],
    shapes: ["coin"],
    sizeRange: [16, 24],
    movement: "float-spin",
  },
  xp: {
    colors: ["#a855f7", "#7c3aed", "#6366f1"],
    shapes: ["sparkle"],
    sizeRange: [6, 14],
    movement: "float-up",
  },
  celebration: {
    colors: ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"],
    shapes: ["confetti"],
    sizeRange: [6, 12],
    movement: "explode",
  },
  none: {
    colors: [],
    shapes: [],
    sizeRange: [0, 0],
    movement: "none",
  },
};

// Shape renderers
function ParticleShape({ 
  shape, 
  color, 
  size 
}: { 
  shape: string; 
  color: string; 
  size: number;
}) {
  switch (shape) {
    case "star":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      );
    case "heart":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case "petal":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
          <ellipse cx="12" cy="12" rx="6" ry="10" transform="rotate(45 12 12)" opacity="0.8" />
        </svg>
      );
    case "sparkle":
      return (
        <div 
          className="rounded-full animate-pulse"
          style={{ 
            width: size, 
            height: size, 
            background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
            boxShadow: `0 0 ${size}px ${color}`,
          }} 
        />
      );
    case "coin":
      return (
        <div 
          className="rounded-full border-2"
          style={{ 
            width: size, 
            height: size, 
            background: `linear-gradient(135deg, ${color} 0%, #fff8 50%, ${color} 100%)`,
            borderColor: color,
            boxShadow: `0 0 ${size/2}px ${color}40`,
          }} 
        />
      );
    case "flake":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
          <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" stroke={color} strokeWidth="2" fill="none" />
        </svg>
      );
    case "confetti":
      return (
        <div 
          style={{ 
            width: size, 
            height: size * 0.4, 
            background: color,
            borderRadius: "2px",
          }} 
        />
      );
    case "line":
      return (
        <div 
          style={{ 
            width: 2, 
            height: size * 3, 
            background: `linear-gradient(to bottom, transparent, ${color}, transparent)`,
            boxShadow: `0 0 ${size}px ${color}`,
          }} 
        />
      );
    default:
      return (
        <div 
          className="rounded-full"
          style={{ 
            width: size, 
            height: size, 
            background: color,
            boxShadow: `0 0 ${size}px ${color}40`,
          }} 
        />
      );
  }
}

// Background animation component
function BackgroundAnimation({ type }: { type: string }) {
  switch (type) {
    case "gradient-shift":
      return (
        <motion.div
          className="absolute inset-0 opacity-30"
          style={{
            background: "linear-gradient(45deg, var(--theme-glow-color), transparent, var(--theme-glow-color))",
            backgroundSize: "400% 400%",
          }}
          animate={{
            backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      );
    case "pulse":
      return (
        <motion.div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(circle at center, var(--theme-glow-color) 0%, transparent 70%)",
          }}
          animate={{
            opacity: [0.1, 0.3, 0.1],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      );
    case "aurora":
      return (
        <motion.div className="absolute inset-0 overflow-hidden opacity-40">
          <motion.div
            className="absolute w-[200%] h-[200%] -top-1/2 -left-1/2"
            style={{
              background: "conic-gradient(from 0deg, var(--theme-glow-color), transparent, hsl(var(--secondary)), transparent, var(--theme-glow-color))",
              filter: "blur(60px)",
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      );
    case "wave":
      return (
        <div className="absolute inset-0 overflow-hidden opacity-20">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute bottom-0 left-0 right-0 h-40"
              style={{
                background: `linear-gradient(to top, var(--theme-glow-color), transparent)`,
                borderRadius: "100% 100% 0 0",
              }}
              animate={{
                y: [0, -20, 0],
                scaleY: [1, 1.1, 1],
              }}
              transition={{
                duration: 3 + i,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.5,
              }}
            />
          ))}
        </div>
      );
    case "matrix":
      return (
        <div className="absolute inset-0 overflow-hidden opacity-10">
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-px"
              style={{
                left: `${(i / 20) * 100}%`,
                height: "100%",
                background: `linear-gradient(to bottom, transparent, var(--theme-glow-color), transparent)`,
              }}
              animate={{
                y: ["-100%", "100%"],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                ease: "linear",
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      );
    case "sparkle":
      return (
        <div className="absolute inset-0 overflow-hidden">
          {Array.from({ length: 15 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                background: "var(--theme-glow-color)",
                boxShadow: "0 0 10px var(--theme-glow-color)",
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1.5, 0],
              }}
              transition={{
                duration: 2 + Math.random(),
                repeat: Infinity,
                delay: Math.random() * 3,
              }}
            />
          ))}
        </div>
      );
    default:
      return null;
  }
}

export function ThemeBackground() {
  const { effects, currentTheme } = useTheme();
  const [particles, setParticles] = useState<Particle[]>([]);

  const config = useMemo(() => 
    particleConfigs[effects.particleType] || particleConfigs.none,
    [effects.particleType]
  );

  // Generate particles
  useEffect(() => {
    if (effects.particleType === "none" || !config.colors.length) {
      setParticles([]);
      return;
    }

    const newParticles: Particle[] = Array.from({ length: effects.particleCount }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: config.sizeRange[0] + Math.random() * (config.sizeRange[1] - config.sizeRange[0]),
      duration: 4 + Math.random() * 4,
      delay: Math.random() * 5,
      color: config.colors[Math.floor(Math.random() * config.colors.length)],
      opacity: 0.3 + Math.random() * 0.5,
    }));

    setParticles(newParticles);
  }, [effects.particleType, effects.particleCount, config]);

  // Get movement animation
  const getMovement = (particle: Particle) => {
    switch (config.movement) {
      case "float-up":
        return {
          y: [particle.y + "%", (particle.y - 120) + "%"],
          x: [particle.x + "%", (particle.x + (Math.random() - 0.5) * 20) + "%"],
          opacity: [0, particle.opacity, particle.opacity, 0],
        };
      case "float-up-slow":
        return {
          y: [particle.y + 20 + "%", (particle.y - 100) + "%"],
          x: [particle.x + "%", (particle.x + Math.sin(particle.id) * 10) + "%"],
          opacity: [0, particle.opacity, particle.opacity, 0],
          scale: [0.5, 1, 1, 0.5],
        };
      case "fall-sway":
        return {
          y: ["-10%", "110%"],
          x: [particle.x + "%", (particle.x + Math.sin(particle.id * 0.5) * 30) + "%"],
          rotate: [0, 360],
          opacity: [0, particle.opacity, particle.opacity, 0],
        };
      case "fall-gentle":
        return {
          y: ["-5%", "105%"],
          x: [particle.x + "%", (particle.x + (Math.random() - 0.5) * 10) + "%"],
          opacity: [0, particle.opacity, particle.opacity, 0],
        };
      case "twinkle":
        return {
          opacity: [0, particle.opacity, 0],
          scale: [0.5, 1.2, 0.5],
        };
      case "pulse-random":
        return {
          opacity: [0, particle.opacity, 0],
          scale: [0, 1, 0],
          x: [particle.x + "%", (particle.x + (Math.random() - 0.5) * 5) + "%"],
        };
      case "float-spin":
        return {
          y: [particle.y + "%", (particle.y - 100) + "%"],
          rotate: [0, 720],
          opacity: [0, particle.opacity, particle.opacity, 0],
        };
      default:
        return {
          opacity: [0, particle.opacity, 0],
        };
    }
  };

  const shape = config.shapes[0] || "circle";

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Background animation layer */}
      <BackgroundAnimation type={effects.backgroundAnimation} />
      
      {/* Glow overlay */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, var(--theme-glow-color) 0%, transparent 50%)`,
        }}
      />

      {/* Particles */}
      <AnimatePresence>
        {particles.map((particle) => (
          <motion.div
            key={`${currentTheme}-${particle.id}`}
            className="absolute"
            style={{
              left: particle.x + "%",
              top: particle.y + "%",
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={getMovement(particle)}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <ParticleShape 
              shape={shape} 
              color={particle.color} 
              size={particle.size} 
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
