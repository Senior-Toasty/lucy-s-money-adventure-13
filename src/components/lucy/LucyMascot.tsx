import { cn } from "@/lib/utils";
import { LucyExpression, LUCY_EXPRESSIONS } from "@/lib/constants";
import { motion } from "framer-motion";

interface LucyMascotProps {
  expression?: LucyExpression;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  animate?: boolean;
  message?: string;
}

const sizeClasses = {
  sm: "w-12 h-12 text-2xl",
  md: "w-16 h-16 text-3xl",
  lg: "w-24 h-24 text-5xl",
  xl: "w-32 h-32 text-6xl",
};

export function LucyMascot({
  expression = "happy",
  size = "md",
  className,
  animate = true,
  message,
}: LucyMascotProps) {
  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <motion.div
        initial={animate ? { scale: 0.8, opacity: 0 } : false}
        animate={animate ? { scale: 1, opacity: 1 } : false}
        whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
        transition={{ duration: 0.3 }}
        className={cn(
          "relative flex items-center justify-center rounded-full",
          "bg-gradient-to-br from-primary to-warning",
          "shadow-lg shadow-primary/30",
          sizeClasses[size]
        )}
      >
        {/* Coin rim */}
        <div className="absolute inset-1 rounded-full border-2 border-primary-foreground/30" />
        
        {/* Face */}
        <motion.span
          animate={animate ? { 
            y: [0, -2, 0],
          } : false}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="relative z-10"
        >
          {LUCY_EXPRESSIONS[expression]}
        </motion.span>

        {/* Glasses overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-2/3 h-1/4 flex justify-center gap-1 -translate-y-1">
            <div className="w-1/3 h-full border-2 border-foreground/40 rounded-full bg-foreground/10" />
            <div className="w-1/3 h-full border-2 border-foreground/40 rounded-full bg-foreground/10" />
          </div>
        </div>

        {/* Shine effect */}
        <div className="absolute top-2 left-2 w-2 h-2 bg-white/50 rounded-full" />
      </motion.div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative max-w-[200px] bg-card border border-border rounded-2xl rounded-tl-sm px-3 py-2 shadow-md"
        >
          <p className="text-sm text-foreground">{message}</p>
          {/* Speech bubble arrow */}
          <div className="absolute -top-2 left-4 w-3 h-3 bg-card border-l border-t border-border rotate-45" />
        </motion.div>
      )}
    </div>
  );
}
