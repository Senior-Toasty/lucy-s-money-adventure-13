import { motion, AnimatePresence } from "framer-motion";
import { getLevelInfo } from "@/lib/constants";
import { Sparkles, TrendingUp } from "lucide-react";

interface LevelUpToastProps {
  newLevel: number | null;
  onClose: () => void;
}

export function LevelUpToast({ newLevel, onClose }: LevelUpToastProps) {
  if (!newLevel) return null;

  const levelInfo = getLevelInfo((newLevel - 1) * 500 + 1);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ type: "spring", damping: 12, stiffness: 150 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          className="relative"
          initial={{ y: 50 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.1 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Particle explosion */}
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute left-1/2 top-1/2 w-3 h-3 rounded-full bg-gradient-to-br from-xp to-secondary"
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{
                x: Math.cos((i / 20) * Math.PI * 2) * 150,
                y: Math.sin((i / 20) * Math.PI * 2) * 150,
                opacity: 0,
                scale: [1, 1.5, 0],
              }}
              transition={{ duration: 1, delay: 0.3 }}
            />
          ))}

          <motion.div
            className="bg-gradient-to-br from-xp/20 to-secondary/20 border border-xp/30 rounded-3xl p-8 text-center shadow-2xl"
            initial={{ rotateY: 90 }}
            animate={{ rotateY: 0 }}
            transition={{ duration: 0.6, type: "spring" }}
          >
            {/* Icon */}
            <motion.div
              className="relative mx-auto w-24 h-24 mb-4"
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-xp to-secondary rounded-2xl flex items-center justify-center text-5xl font-display font-bold text-white shadow-lg">
                {newLevel}
              </div>
              <motion.div
                className="absolute -top-2 -right-2"
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-8 h-8 text-yellow-400" />
              </motion.div>
              <motion.div
                className="absolute -bottom-1 -left-1"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 }}
              >
                <TrendingUp className="w-6 h-6 text-success" />
              </motion.div>
            </motion.div>

            {/* Text */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-sm text-muted-foreground uppercase tracking-widest mb-2"
            >
              ⬆️ Level Up!
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-2xl font-bold mb-1"
            >
              Level {newLevel}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-lg text-xp font-medium"
            >
              {levelInfo.title}
            </motion.p>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              onClick={onClose}
              className="mt-6 px-6 py-2 bg-primary text-primary-foreground rounded-full font-medium hover:opacity-90 transition-opacity"
            >
              Awesome! 🎉
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
