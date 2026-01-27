import { motion } from "framer-motion";
import { Coins, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface CoinBalanceProps {
  coins: number;
  compact?: boolean;
  showGain?: number;
  onClick?: () => void;
}

export function CoinBalance({ coins, compact = false, showGain, onClick }: CoinBalanceProps) {
  if (compact) {
    return (
      <motion.button
        onClick={onClick}
        className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-coins/10 hover:bg-coins/20 transition-colors"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          animate={{ rotateY: [0, 360] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Coins className="w-4 h-4 text-coins" />
        </motion.div>
        <span className="text-sm font-bold text-coins">{coins.toLocaleString()}</span>
        {showGain && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="text-xs text-success font-medium"
          >
            +{showGain}
          </motion.span>
        )}
      </motion.button>
    );
  }

  return (
    <motion.button
      onClick={onClick}
      className="relative p-4 rounded-2xl bg-gradient-to-br from-coins/20 to-yellow-500/10 border border-coins/30 hover:border-coins/50 transition-colors"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center gap-4">
        {/* Coin Stack */}
        <div className="relative w-12 h-12">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute w-10 h-10 rounded-full bg-gradient-to-br from-coins to-yellow-600 flex items-center justify-center border-2 border-yellow-400/50 shadow-md"
              style={{
                left: i * 2,
                bottom: i * 3,
                zIndex: 3 - i,
              }}
              animate={{
                y: [0, -2, 0],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.15,
              }}
            >
              {i === 2 && <span className="text-lg font-bold text-yellow-900">$</span>}
            </motion.div>
          ))}
        </div>

        {/* Content */}
        <div className="text-left">
          <span className="text-3xl font-bold text-coins">{coins.toLocaleString()}</span>
          <p className="text-xs text-muted-foreground">coins</p>
        </div>

        {/* Coin Gain Animation */}
        {showGain && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="ml-auto flex items-center gap-1 text-success font-bold"
          >
            <TrendingUp className="w-4 h-4" />
            +{showGain}
          </motion.div>
        )}
      </div>
    </motion.button>
  );
}
