import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  intensity?: "subtle" | "medium" | "strong" | "extreme";
  hoverEffect?: boolean;
  shimmer?: boolean;
  borderGlow?: boolean;
}

const intensityStyles = {
  subtle: {
    blur: "backdrop-blur-sm",
    bg: "bg-card/60",
    shadow: "shadow-lg",
  },
  medium: {
    blur: "backdrop-blur-md",
    bg: "bg-card/50",
    shadow: "shadow-xl",
  },
  strong: {
    blur: "backdrop-blur-lg",
    bg: "bg-card/40",
    shadow: "shadow-2xl",
  },
  extreme: {
    blur: "backdrop-blur-xl",
    bg: "bg-card/30",
    shadow: "shadow-2xl",
  },
};

export function GlassCard({
  children,
  className,
  glowColor,
  intensity = "medium",
  hoverEffect = true,
  shimmer = false,
  borderGlow = false,
  ...motionProps
}: GlassCardProps) {
  const styles = intensityStyles[intensity];

  return (
    <motion.div
      className={cn(
        "relative rounded-2xl overflow-hidden",
        styles.blur,
        styles.bg,
        styles.shadow,
        "border border-white/10",
        hoverEffect && "hover:scale-[1.02] hover:shadow-3xl transition-all duration-300",
        className
      )}
      style={{
        boxShadow: glowColor 
          ? `0 0 30px ${glowColor}40, 0 0 60px ${glowColor}20, inset 0 1px 1px rgba(255,255,255,0.1)`
          : undefined,
      }}
      whileHover={hoverEffect ? { y: -4 } : undefined}
      {...motionProps}
    >
      {/* Gradient border glow */}
      {borderGlow && (
        <div 
          className="absolute inset-0 rounded-2xl opacity-50"
          style={{
            background: `linear-gradient(135deg, ${glowColor || 'hsl(var(--primary))'}40, transparent, ${glowColor || 'hsl(var(--secondary))'}40)`,
            padding: 1,
          }}
        />
      )}

      {/* Shimmer effect */}
      {shimmer && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          animate={{ x: ["-200%", "200%"] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
      )}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Top highlight */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    </motion.div>
  );
}

// Luxury glass card variant with extra effects
export function LuxuryGlassCard({
  children,
  className,
  variant = "gold",
  ...props
}: GlassCardProps & { variant?: "gold" | "purple" | "pink" | "cyan" }) {
  const variantStyles = {
    gold: {
      glow: "#fbbf24",
      gradient: "from-amber-500/20 via-yellow-400/10 to-orange-500/20",
    },
    purple: {
      glow: "#a855f7",
      gradient: "from-purple-500/20 via-violet-400/10 to-indigo-500/20",
    },
    pink: {
      glow: "#ec4899",
      gradient: "from-pink-500/20 via-rose-400/10 to-fuchsia-500/20",
    },
    cyan: {
      glow: "#06b6d4",
      gradient: "from-cyan-500/20 via-teal-400/10 to-blue-500/20",
    },
  };

  const style = variantStyles[variant];

  return (
    <GlassCard
      glowColor={style.glow}
      intensity="strong"
      shimmer
      borderGlow
      className={cn(
        `bg-gradient-to-br ${style.gradient}`,
        className
      )}
      {...props}
    >
      {children}
    </GlassCard>
  );
}
