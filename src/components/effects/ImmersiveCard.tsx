import { motion, HTMLMotionProps } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface ImmersiveCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  variant?: "default" | "glass" | "glow" | "neon" | "solid";
  glowOnHover?: boolean;
  scaleOnHover?: boolean;
  className?: string;
}

export function ImmersiveCard({
  children,
  variant = "glass",
  glowOnHover = true,
  scaleOnHover = true,
  className,
  ...props
}: ImmersiveCardProps) {
  const { effects } = useTheme();

  const baseStyles = "relative rounded-2xl overflow-hidden transition-all duration-300";
  
  const variantStyles = {
    default: "bg-card border border-border",
    glass: `backdrop-blur-[${effects.glassBlur}px] bg-card/80 border border-white/10`,
    glow: "bg-card border-2",
    neon: "bg-black/80 border-2",
    solid: "bg-card border border-border",
  };

  const getGlowStyle = () => {
    if (variant === "glow" || variant === "neon") {
      return {
        borderColor: effects.primaryGlow,
        boxShadow: `0 0 ${effects.glowIntensity}px ${effects.primaryGlow}40, inset 0 0 20px ${effects.primaryGlow}10`,
      };
    }
    return {};
  };

  return (
    <motion.div
      className={cn(baseStyles, variantStyles[variant], className)}
      style={getGlowStyle()}
      whileHover={scaleOnHover ? { 
        scale: effects.cardHoverScale,
        boxShadow: glowOnHover 
          ? `0 0 ${effects.glowIntensity * 1.5}px ${effects.primaryGlow}60, 0 10px 40px -10px ${effects.primaryGlow}40`
          : undefined,
      } : undefined}
      whileTap={{ scale: 0.98 }}
      transition={{ 
        type: "spring", 
        stiffness: 400, 
        damping: 25,
        duration: effects.transitionSpeed / 1000,
      }}
      {...props}
    >
      {/* Glass reflection effect */}
      {variant === "glass" && (
        <div className="absolute inset-0 pointer-events-none">
          <div 
            className="absolute top-0 left-0 right-0 h-1/3 opacity-20"
            style={{
              background: "linear-gradient(to bottom, white, transparent)",
            }}
          />
        </div>
      )}
      
      {/* Neon border glow */}
      {variant === "neon" && (
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            boxShadow: `inset 0 0 30px ${effects.primaryGlow}20`,
          }}
          animate={{
            boxShadow: [
              `inset 0 0 20px ${effects.primaryGlow}10`,
              `inset 0 0 40px ${effects.primaryGlow}30`,
              `inset 0 0 20px ${effects.primaryGlow}10`,
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}

      {/* Content */}
      <div className="relative z-10">{children}</div>
      
      {/* Shimmer effect on hover */}
      {glowOnHover && (
        <motion.div
          className="absolute inset-0 pointer-events-none opacity-0"
          whileHover={{ opacity: 1 }}
        >
          <motion.div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(90deg, transparent, ${effects.primaryGlow}20, transparent)`,
            }}
            animate={{
              x: ["-100%", "200%"],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              repeatDelay: 1,
            }}
          />
        </motion.div>
      )}
    </motion.div>
  );
}

// Specialized cards
export function GlassCard({ 
  children, 
  className,
  ...props 
}: Omit<ImmersiveCardProps, "variant">) {
  return (
    <ImmersiveCard variant="glass" className={className} {...props}>
      {children}
    </ImmersiveCard>
  );
}

export function NeonCard({ 
  children, 
  className,
  ...props 
}: Omit<ImmersiveCardProps, "variant">) {
  return (
    <ImmersiveCard variant="neon" className={className} {...props}>
      {children}
    </ImmersiveCard>
  );
}

export function GlowCard({ 
  children, 
  className,
  ...props 
}: Omit<ImmersiveCardProps, "variant">) {
  return (
    <ImmersiveCard variant="glow" className={className} {...props}>
      {children}
    </ImmersiveCard>
  );
}
