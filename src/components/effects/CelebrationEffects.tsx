import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { useEffect, useState } from "react";

// Full-screen celebration overlay
export function CelebrationOverlay() {
  const { isCelebrating, celebrationType, effects } = useTheme();
  
  if (!isCelebrating) return null;

  return (
    <AnimatePresence>
      {isCelebrating && (
        <motion.div
          className="fixed inset-0 z-[100] pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {celebrationType === "levelUp" && (
            <LevelUpCelebration effect={effects.levelUpEffect} />
          )}
          {celebrationType === "achievement" && (
            <AchievementCelebration effect={effects.achievementEffect} />
          )}
          {celebrationType === "streak" && (
            <StreakCelebration />
          )}
          {celebrationType === "goal" && (
            <GoalCelebration />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Level Up celebration
function LevelUpCelebration({ effect }: { effect: string }) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; color: string; size: number }>>([]);
  
  useEffect(() => {
    const newParticles = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      x: 50 + (Math.random() - 0.5) * 10,
      y: 50,
      color: `hsl(${Math.random() * 360}, 80%, 60%)`,
      size: 8 + Math.random() * 16,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <>
      {/* Flash effect */}
      <motion.div
        className="absolute inset-0 bg-white"
        initial={{ opacity: 0.8 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      />
      
      {/* Radial burst */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ scale: 0, opacity: 1 }}
        animate={{ scale: 3, opacity: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <div 
          className="w-40 h-40 rounded-full"
          style={{
            background: "radial-gradient(circle, var(--theme-glow-color) 0%, transparent 70%)",
          }}
        />
      </motion.div>

      {/* Particles */}
      {particles.map((particle) => {
        const angle = (particle.id / particles.length) * Math.PI * 2;
        const distance = 100 + Math.random() * 300;
        
        return (
          <motion.div
            key={particle.id}
            className="absolute left-1/2 top-1/2 rounded-full"
            style={{
              width: particle.size,
              height: particle.size,
              background: effect === "coins" 
                ? "linear-gradient(135deg, #ffd700, #ff8c00)"
                : particle.color,
              boxShadow: `0 0 ${particle.size}px ${particle.color}`,
            }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance + (effect === "confetti" ? 200 : 0),
              scale: [0, 1.5, 1, 0],
              opacity: [1, 1, 1, 0],
              rotate: effect === "coins" ? [0, 720] : [0, Math.random() * 360],
            }}
            transition={{
              duration: 1.5,
              ease: "easeOut",
            }}
          >
            {effect === "coins" && <span className="text-xs">🪙</span>}
          </motion.div>
        );
      })}

      {/* Fireworks for fireworks effect */}
      {effect === "fireworks" && (
        <>
          {[
            { x: "25%", y: "30%", delay: 0.2 },
            { x: "75%", y: "25%", delay: 0.5 },
            { x: "50%", y: "40%", delay: 0.8 },
            { x: "30%", y: "60%", delay: 1 },
            { x: "70%", y: "55%", delay: 1.2 },
          ].map((fw, i) => (
            <Firework key={i} x={fw.x} y={fw.y} delay={fw.delay} />
          ))}
        </>
      )}
    </>
  );
}

// Firework component
function Firework({ x, y, delay }: { x: string; y: string; delay: number }) {
  return (
    <motion.div
      className="absolute"
      style={{ left: x, top: y }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay }}
    >
      {Array.from({ length: 20 }).map((_, i) => {
        const angle = (i / 20) * Math.PI * 2;
        const distance = 60 + Math.random() * 40;
        const color = `hsl(${Math.random() * 60 + 30}, 100%, 60%)`;
        
        return (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{ background: color, boxShadow: `0 0 8px ${color}` }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance + 30,
              opacity: [1, 1, 0],
            }}
            transition={{
              duration: 1,
              delay: delay,
              ease: "easeOut",
            }}
          />
        );
      })}
    </motion.div>
  );
}

// Achievement celebration
function AchievementCelebration({ effect }: { effect: string }) {
  return (
    <>
      {/* Glow pulse */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(circle at center, var(--theme-glow-color) 0%, transparent 50%)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.5, 0] }}
        transition={{ duration: 1.5 }}
      />
      
      {/* Stars burst */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <motion.div
            key={i}
            className="absolute left-1/2 top-1/2 text-2xl"
            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
            animate={{
              x: Math.cos(angle) * 150,
              y: Math.sin(angle) * 150,
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
              rotate: [0, 180],
            }}
            transition={{
              duration: 1.2,
              delay: i * 0.05,
            }}
          >
            ⭐
          </motion.div>
        );
      })}
    </>
  );
}

// Streak celebration (fire burst)
function StreakCelebration() {
  return (
    <>
      {/* Fire effect */}
      <motion.div
        className="absolute left-1/2 bottom-0 -translate-x-1/2 w-full h-1/2"
        style={{
          background: "linear-gradient(to top, #f97316 0%, #fbbf24 30%, transparent 100%)",
          filter: "blur(40px)",
        }}
        initial={{ opacity: 0, scaleY: 0 }}
        animate={{ 
          opacity: [0, 0.6, 0],
          scaleY: [0, 1.5, 0],
        }}
        transition={{ duration: 1.5 }}
      />
      
      {/* Fire emojis */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-3xl"
          style={{ left: `${20 + Math.random() * 60}%`, bottom: "10%" }}
          initial={{ y: 0, opacity: 0, scale: 0 }}
          animate={{
            y: [-50, -300 - Math.random() * 200],
            opacity: [0, 1, 0],
            scale: [0, 1.5, 0],
            x: (Math.random() - 0.5) * 100,
          }}
          transition={{
            duration: 1 + Math.random() * 0.5,
            delay: Math.random() * 0.5,
          }}
        >
          🔥
        </motion.div>
      ))}
    </>
  );
}

// Goal celebration (checkmark burst)
function GoalCelebration() {
  return (
    <>
      {/* Success flash */}
      <motion.div
        className="absolute inset-0 bg-green-500/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 0.8 }}
      />
      
      {/* Central checkmark */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: [0, 1.5, 1], rotate: 0 }}
        transition={{ duration: 0.6, ease: "backOut" }}
      >
        <div className="w-32 h-32 rounded-full bg-green-500 flex items-center justify-center text-6xl shadow-2xl">
          ✓
        </div>
      </motion.div>
      
      {/* Confetti */}
      {Array.from({ length: 50 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2"
          style={{
            width: 8 + Math.random() * 8,
            height: 8 + Math.random() * 8,
            background: `hsl(${100 + Math.random() * 60}, 70%, 50%)`,
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
          }}
          initial={{ x: 0, y: 0, scale: 0 }}
          animate={{
            x: (Math.random() - 0.5) * 400,
            y: [0, -100, 300],
            scale: [0, 1, 0],
            rotate: Math.random() * 720,
          }}
          transition={{
            duration: 1.5,
            delay: 0.3 + Math.random() * 0.3,
          }}
        />
      ))}
    </>
  );
}

// Coin rain effect (can be triggered independently)
export function CoinRainEffect({ active = false }: { active: boolean }) {
  if (!active) return null;
  
  return (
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
  );
}

// XP gain floating effect
export function XpFloatEffect({ 
  amount, 
  position 
}: { 
  amount: number; 
  position: { x: number; y: number };
}) {
  return (
    <motion.div
      className="fixed z-50 pointer-events-none"
      style={{ left: position.x, top: position.y }}
      initial={{ opacity: 1, y: 0, scale: 0.5 }}
      animate={{ 
        opacity: [1, 1, 0],
        y: -60,
        scale: 1,
      }}
      transition={{ duration: 1.5 }}
    >
      <div className="px-3 py-1 rounded-full bg-xp text-white font-bold text-sm shadow-lg">
        +{amount} XP
      </div>
    </motion.div>
  );
}

// Coin gain floating effect  
export function CoinFloatEffect({ 
  amount, 
  position 
}: { 
  amount: number; 
  position: { x: number; y: number };
}) {
  return (
    <motion.div
      className="fixed z-50 pointer-events-none"
      style={{ left: position.x, top: position.y }}
      initial={{ opacity: 1, y: 0, scale: 0.5 }}
      animate={{ 
        opacity: [1, 1, 0],
        y: -60,
        scale: 1,
      }}
      transition={{ duration: 1.5 }}
    >
      <div className="px-3 py-1 rounded-full bg-coins text-white font-bold text-sm shadow-lg flex items-center gap-1">
        🪙 +{amount}
      </div>
    </motion.div>
  );
}
