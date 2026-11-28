import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { clampPercent } from "@/lib/money";
import { cn } from "@/lib/utils";

interface CircularProgressProps {
  /** Percentage, clamped to 0–100 before rendering. */
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  icon?: ReactNode;
  label?: string;
  caption?: string;
  className?: string;
}

export function CircularProgress({
  value,
  size = 96,
  stroke = 9,
  color = "hsl(var(--primary))",
  trackColor = "hsl(var(--muted))",
  icon,
  label,
  caption,
  className,
}: CircularProgressProps) {
  const percentage = clampPercent(value);
  const reducedMotion = useReducedMotion();
  const accessibleLabel = label ?? `Progress ${Math.round(percentage)} percent`;

  return (
    <div
      role="progressbar"
      aria-label={accessibleLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percentage)}
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
        focusable="false"
      >
        <circle
          cx="50"
          cy="50"
          r={50 - stroke / 2}
          pathLength={100}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <motion.circle
          cx="50"
          cy="50"
          r={50 - stroke / 2}
          pathLength={100}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray="100"
          initial={reducedMotion ? { strokeDashoffset: 100 - percentage } : { strokeDashoffset: 100 }}
          animate={{ strokeDashoffset: 100 - percentage }}
          transition={{ duration: reducedMotion ? 0 : 0.8, ease: "easeOut" }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
        {icon && <div className="text-xl leading-none">{icon}</div>}
        <span className="text-lg font-display font-bold leading-none">{Math.round(percentage)}%</span>
        {caption && <span className="mt-1 text-2xs text-muted-foreground leading-tight">{caption}</span>}
      </div>
    </div>
  );
}
