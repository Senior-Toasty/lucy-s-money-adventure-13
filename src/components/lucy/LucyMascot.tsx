import { cn } from "@/lib/utils";
import { LucyExpression, LUCY_EXPRESSIONS, LUCY_OUTFITS } from "@/lib/constants";
import { motion, AnimatePresence } from "framer-motion";
import { useProfile } from "@/hooks/useProfile";

interface LucyMascotProps {
  expression?: LucyExpression;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
  animate?: boolean;
  message?: string;
  showOutfit?: boolean;
  onTap?: () => void;
}

const sizeClasses = {
  sm: "w-12 h-12 text-2xl",
  md: "w-16 h-16 text-3xl",
  lg: "w-24 h-24 text-5xl",
  xl: "w-32 h-32 text-6xl",
  "2xl": "w-40 h-40 text-7xl",
};

export function LucyMascot({
  expression = "happy",
  size = "md",
  className,
  animate = true,
  message,
  showOutfit = false,
  onTap,
}: LucyMascotProps) {
  const { profile } = useProfile();
  const theme = profile?.theme || "classic-lucy";
  const outfit = LUCY_OUTFITS[theme as keyof typeof LUCY_OUTFITS] || LUCY_OUTFITS["classic-lucy"];

  const getAnimationProps = () => {
    switch (expression) {
      case "excited":
      case "celebrating":
        return {
          scale: [1, 1.2, 1],
          y: [0, -20, 0],
        };
      case "thinking":
        return {
          rotate: [0, -10, 10, 0],
        };
      case "concerned":
        return {
          x: [0, -3, 3, 0],
        };
      case "sleepy":
        return {
          y: [0, 2, 0],
          rotate: [0, -2, 2, 0],
        };
      default:
        return {
          y: [0, -5, 0],
        };
    }
  };

  const getTransitionProps = () => {
    switch (expression) {
      case "excited":
      case "celebrating":
        return { duration: 0.6, repeat: 2 };
      case "thinking":
        return { duration: 1.5, repeat: Infinity };
      case "concerned":
        return { duration: 0.3, repeat: 3 };
      case "sleepy":
        return { duration: 3, repeat: Infinity };
      default:
        return { duration: 2, repeat: Infinity };
    }
  };

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <motion.div
        initial={animate ? { scale: 0.8, opacity: 0 } : false}
        animate={animate ? { scale: 1, opacity: 1 } : false}
        whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
        whileTap={onTap ? { scale: 0.95 } : undefined}
        onClick={onTap}
        className={cn(
          "relative flex items-center justify-center rounded-full cursor-pointer",
          "bg-gradient-to-br from-primary to-warning",
          "shadow-lg shadow-primary/30",
          sizeClasses[size]
        )}
      >
        {/* Coin rim with glow */}
        <motion.div 
          className="absolute inset-1 rounded-full border-2 border-primary-foreground/30"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        
        {/* Outfit indicator (hoodie collar) */}
        {showOutfit && (
          <motion.div
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2/3 h-1/4 rounded-b-full"
            style={{ backgroundColor: outfit.hoodie }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          />
        )}

        {/* Face with animations */}
        <motion.span
          animate={animate ? getAnimationProps() : undefined}
          transition={animate ? getTransitionProps() : undefined}
          className="relative z-10 select-none"
        >
          {LUCY_EXPRESSIONS[expression]}
        </motion.span>

        {/* Glasses overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-2/3 h-1/4 flex justify-center gap-1 -translate-y-1">
            <motion.div 
              className="w-1/3 h-full border-2 border-foreground/40 rounded-full bg-foreground/10"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <motion.div 
              className="w-1/3 h-full border-2 border-foreground/40 rounded-full bg-foreground/10"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
            />
          </div>
        </div>

        {/* Multiple shine effects */}
        <motion.div 
          className="absolute top-2 left-2 w-2 h-2 bg-white/60 rounded-full"
          animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.div 
          className="absolute top-3 left-4 w-1 h-1 bg-white/40 rounded-full"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 0.3 }}
        />

        {/* Particle effects for special expressions */}
        <AnimatePresence>
          {(expression === "celebrating" || expression === "excited") && (
            <>
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full"
                  style={{ 
                    backgroundColor: i % 2 === 0 ? outfit.hoodie : outfit.accent,
                  }}
                  initial={{ 
                    opacity: 1, 
                    scale: 0,
                    x: 0, 
                    y: 0 
                  }}
                  animate={{ 
                    opacity: 0, 
                    scale: 1,
                    x: (Math.random() - 0.5) * 60,
                    y: -40 - Math.random() * 30,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ 
                    duration: 0.8, 
                    delay: i * 0.1,
                    repeat: Infinity,
                    repeatDelay: 1,
                  }}
                />
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Blush for happy expressions */}
        {(expression === "happy" || expression === "love" || expression === "proud") && (
          <>
            <motion.div 
              className="absolute w-3 h-2 bg-pink-400/30 rounded-full -translate-y-1 -translate-x-4"
              animate={{ opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.div 
              className="absolute w-3 h-2 bg-pink-400/30 rounded-full -translate-y-1 translate-x-4"
              animate={{ opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            />
          </>
        )}
      </motion.div>

      {/* Speech bubble */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="relative max-w-[220px] bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3 shadow-lg"
          >
            <p className="text-sm text-foreground leading-relaxed">{message}</p>
            {/* Speech bubble arrow */}
            <div className="absolute -top-2 left-4 w-3 h-3 bg-card border-l border-t border-border rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
