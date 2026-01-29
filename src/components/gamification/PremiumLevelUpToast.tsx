import { motion, AnimatePresence } from "framer-motion";
import { getLevelInfo } from "@/lib/constants";
import { Sparkles, TrendingUp, Star, Crown } from "lucide-react";
import { CelebrationBurst, CoinRain } from "@/components/effects/ParticleSystem";
import { useState, useEffect } from "react";

interface PremiumLevelUpToastProps {
  newLevel: number | null;
  onClose: () => void;
}

export function PremiumLevelUpToast({ newLevel, onClose }: PremiumLevelUpToastProps) {
  const [showCoinRain, setShowCoinRain] = useState(false);
  const [showBurst, setShowBurst] = useState(false);

  useEffect(() => {
    if (newLevel) {
      setShowBurst(true);
      setTimeout(() => setShowCoinRain(true), 500);
      setTimeout(() => setShowCoinRain(false), 2500);
    }
  }, [newLevel]);

  if (!newLevel) return null;

  const levelInfo = getLevelInfo((newLevel - 1) * 500 + 1);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClick={onClose}
      >
        {/* Backdrop with radial gradient */}
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            background: "radial-gradient(circle at center, rgba(168,85,247,0.3) 0%, rgba(0,0,0,0.8) 100%)",
            backdropFilter: "blur(8px)",
          }}
        />

        {/* Celebration effects */}
        <CelebrationBurst active={showBurst} onComplete={() => setShowBurst(false)} />
        <CoinRain active={showCoinRain} />

        {/* Main content */}
        <motion.div
          className="relative z-10"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", damping: 12, stiffness: 150 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Outer glow ring */}
          <motion.div
            className="absolute -inset-8 rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(168,85,247,0.4) 0%, transparent 70%)",
            }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          {/* Rotating particles */}
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-3 h-3 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500"
              style={{
                top: "50%",
                left: "50%",
              }}
              animate={{
                x: Math.cos((i / 12) * Math.PI * 2) * 120,
                y: Math.sin((i / 12) * Math.PI * 2) * 120,
                scale: [1, 1.5, 1],
                opacity: [0.8, 1, 0.8],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: i * 0.1,
              }}
            />
          ))}

          {/* Main card */}
          <motion.div
            className="relative bg-gradient-to-br from-purple-900/90 via-violet-800/90 to-indigo-900/90 rounded-3xl p-8 text-center border border-purple-500/30 shadow-2xl overflow-hidden"
            style={{
              boxShadow: "0 0 60px rgba(168,85,247,0.5), 0 0 120px rgba(139,92,246,0.3)",
            }}
          >
            {/* Background shimmer */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              animate={{ x: ["-200%", "200%"] }}
              transition={{ duration: 3, repeat: Infinity }}
            />

            {/* Level badge */}
            <motion.div
              className="relative mx-auto w-28 h-28 mb-6"
              animate={{
                rotateY: [0, 360],
              }}
              transition={{ duration: 2, delay: 0.5 }}
            >
              {/* Outer ring */}
              <motion.div
                className="absolute inset-0 rounded-2xl bg-gradient-to-br from-yellow-400 via-amber-500 to-orange-600"
                animate={{
                  boxShadow: [
                    "0 0 20px rgba(251,191,36,0.5)",
                    "0 0 40px rgba(251,191,36,0.8)",
                    "0 0 20px rgba(251,191,36,0.5)",
                  ],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />

              {/* Inner content */}
              <div className="absolute inset-2 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 flex flex-col items-center justify-center">
                <Crown className="w-6 h-6 text-yellow-400 mb-1" />
                <span className="text-4xl font-bold text-white font-display">
                  {newLevel}
                </span>
              </div>

              {/* Corner sparkles */}
              <motion.div
                className="absolute -top-2 -right-2"
                animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Sparkles className="w-8 h-8 text-yellow-400" />
              </motion.div>
              <motion.div
                className="absolute -bottom-2 -left-2"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
              >
                <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
              </motion.div>
            </motion.div>

            {/* Text content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <motion.p
                className="text-lg text-purple-300 uppercase tracking-[0.3em] mb-2 font-semibold"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                ⚡ LEVEL UP ⚡
              </motion.p>
              <h2 className="text-3xl font-bold text-white mb-2 font-display">
                Level {newLevel}
              </h2>
              <motion.p
                className="text-xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 font-bold"
                animate={{
                  backgroundPosition: ["0%", "100%", "0%"],
                }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{ backgroundSize: "200% 100%" }}
              >
                {levelInfo.title}
              </motion.p>
            </motion.div>

            {/* Rewards preview */}
            <motion.div
              className="mt-6 flex items-center justify-center gap-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-purple-500/30 text-purple-200">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">+100 XP Bonus</span>
              </div>
              <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/30 text-amber-200">
                <span className="text-sm">🪙</span>
                <span className="text-sm font-medium">+50 Coins</span>
              </div>
            </motion.div>

            {/* CTA button */}
            <motion.button
              className="mt-6 px-8 py-3 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 text-purple-900 font-bold text-lg shadow-lg"
              onClick={onClose}
              whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(251,191,36,0.6)" }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              Awesome! 🎉
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
