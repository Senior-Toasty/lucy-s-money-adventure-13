import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from "react";
import { useProfile } from "@/hooks/useProfile";

// Theme effect configurations
export interface ThemeEffects {
  // Visual effects
  particleType: "coins" | "xp" | "celebration" | "bubbles" | "sakura" | "gold" | "stars" | "neon" | "snow" | "hearts" | "none";
  particleCount: number;
  glowColor: string;
  glowIntensity: number; // 0-100
  glassBlur: number; // px
  glassTint: string;
  
  // Animations
  backgroundAnimation: "none" | "gradient-shift" | "pulse" | "wave" | "aurora" | "matrix" | "sparkle";
  cardHoverScale: number;
  transitionSpeed: number; // ms
  
  // Celebrations
  levelUpEffect: "confetti" | "coins" | "explosion" | "fireworks" | "stars";
  achievementEffect: "flip" | "glow" | "bounce" | "shake" | "particles";
  
  // Colors for effects
  primaryGlow: string;
  secondaryGlow: string;
  accentGlow: string;
  
  // Lucy outfit
  lucyMood: "happy" | "excited" | "cool" | "cozy" | "elegant" | "playful";
}

const defaultEffects: ThemeEffects = {
  particleType: "none",
  particleCount: 15,
  glowColor: "hsl(var(--primary))",
  glowIntensity: 30,
  glassBlur: 20,
  glassTint: "hsl(var(--background) / 0.8)",
  backgroundAnimation: "none",
  cardHoverScale: 1.02,
  transitionSpeed: 300,
  levelUpEffect: "confetti",
  achievementEffect: "glow",
  primaryGlow: "hsl(var(--primary))",
  secondaryGlow: "hsl(var(--secondary))",
  accentGlow: "hsl(var(--accent))",
  lucyMood: "happy",
};

// Theme-specific effect configurations
const themeEffects: Record<string, Partial<ThemeEffects>> = {
  // Premium Themes
  "luxury-gold": {
    particleType: "gold",
    particleCount: 25,
    glowColor: "#ffd700",
    glowIntensity: 50,
    backgroundAnimation: "sparkle",
    levelUpEffect: "coins",
    achievementEffect: "glow",
    primaryGlow: "#ffd700",
    secondaryGlow: "#ffa500",
    accentGlow: "#ff8c00",
    lucyMood: "elegant",
  },
  "midnight-luxury": {
    particleType: "stars",
    particleCount: 30,
    glowColor: "#8b5cf6",
    glowIntensity: 60,
    backgroundAnimation: "aurora",
    levelUpEffect: "fireworks",
    achievementEffect: "particles",
    primaryGlow: "#8b5cf6",
    secondaryGlow: "#a855f7",
    accentGlow: "#c084fc",
    lucyMood: "cool",
  },
  "sakura-luxe": {
    particleType: "sakura",
    particleCount: 20,
    glowColor: "#f9a8d4",
    glowIntensity: 40,
    backgroundAnimation: "gradient-shift",
    levelUpEffect: "confetti",
    achievementEffect: "bounce",
    primaryGlow: "#f9a8d4",
    secondaryGlow: "#fbcfe8",
    accentGlow: "#fce7f3",
    lucyMood: "playful",
  },
  "ocean-depth": {
    particleType: "bubbles",
    particleCount: 25,
    glowColor: "#0ea5e9",
    glowIntensity: 45,
    backgroundAnimation: "wave",
    levelUpEffect: "explosion",
    achievementEffect: "flip",
    primaryGlow: "#0ea5e9",
    secondaryGlow: "#38bdf8",
    accentGlow: "#7dd3fc",
    lucyMood: "cool",
  },
  "sunset-sexy": {
    particleType: "gold",
    particleCount: 20,
    glowColor: "#f97316",
    glowIntensity: 55,
    backgroundAnimation: "gradient-shift",
    levelUpEffect: "fireworks",
    achievementEffect: "glow",
    primaryGlow: "#f97316",
    secondaryGlow: "#fb923c",
    accentGlow: "#fdba74",
    lucyMood: "excited",
  },
  "cyberpunk-sexy": {
    particleType: "neon",
    particleCount: 30,
    glowColor: "#ff0080",
    glowIntensity: 70,
    backgroundAnimation: "matrix",
    levelUpEffect: "explosion",
    achievementEffect: "shake",
    primaryGlow: "#ff0080",
    secondaryGlow: "#00ff80",
    accentGlow: "#8000ff",
    lucyMood: "cool",
  },
  
  // Core Themes
  "classic-lucy": {
    particleType: "coins",
    particleCount: 10,
    glowColor: "#f59e0b",
    glowIntensity: 30,
    backgroundAnimation: "none",
    lucyMood: "happy",
  },
  "midnight-dark": {
    particleType: "stars",
    particleCount: 15,
    glowColor: "#6366f1",
    glowIntensity: 35,
    backgroundAnimation: "pulse",
    lucyMood: "cool",
  },
  
  // Nature Themes
  "forest-retreat": {
    particleType: "none",
    glowColor: "#22c55e",
    glowIntensity: 25,
    backgroundAnimation: "none",
    lucyMood: "cozy",
  },
  "aurora-borealis": {
    particleType: "stars",
    particleCount: 20,
    glowColor: "#10b981",
    glowIntensity: 50,
    backgroundAnimation: "aurora",
    lucyMood: "excited",
  },
  "winter-wonderland": {
    particleType: "snow",
    particleCount: 30,
    glowColor: "#7dd3fc",
    glowIntensity: 35,
    backgroundAnimation: "none",
    lucyMood: "cozy",
  },
  
  // Cyber Themes
  "matrix-green": {
    particleType: "neon",
    particleCount: 25,
    glowColor: "#22c55e",
    glowIntensity: 60,
    backgroundAnimation: "matrix",
    lucyMood: "cool",
  },
  "synthwave": {
    particleType: "neon",
    particleCount: 20,
    glowColor: "#ec4899",
    glowIntensity: 55,
    backgroundAnimation: "gradient-shift",
    lucyMood: "cool",
  },
  "vaporwave": {
    particleType: "neon",
    particleCount: 15,
    glowColor: "#06b6d4",
    glowIntensity: 50,
    backgroundAnimation: "gradient-shift",
    lucyMood: "playful",
  },
  
  // Cute Themes
  "kawaii-pink": {
    particleType: "hearts",
    particleCount: 15,
    glowColor: "#f472b6",
    glowIntensity: 40,
    backgroundAnimation: "sparkle",
    lucyMood: "playful",
  },
  "unicorn": {
    particleType: "stars",
    particleCount: 20,
    glowColor: "#c084fc",
    glowIntensity: 45,
    backgroundAnimation: "gradient-shift",
    lucyMood: "excited",
  },
  "cotton-candy": {
    particleType: "bubbles",
    particleCount: 15,
    glowColor: "#f9a8d4",
    glowIntensity: 35,
    backgroundAnimation: "none",
    lucyMood: "playful",
  },
  
  // Seasonal
  "halloween": {
    particleType: "none",
    glowColor: "#f97316",
    glowIntensity: 50,
    backgroundAnimation: "pulse",
    lucyMood: "excited",
  },
  "christmas": {
    particleType: "snow",
    particleCount: 25,
    glowColor: "#ef4444",
    glowIntensity: 40,
    backgroundAnimation: "sparkle",
    lucyMood: "happy",
  },
  "valentine": {
    particleType: "hearts",
    particleCount: 20,
    glowColor: "#ec4899",
    glowIntensity: 45,
    backgroundAnimation: "none",
    lucyMood: "playful",
  },
};

interface ThemeContextType {
  currentTheme: string;
  effects: ThemeEffects;
  setTheme: (themeId: string) => void;
  triggerCelebration: (type: "levelUp" | "achievement" | "streak" | "goal") => void;
  isCelebrating: boolean;
  celebrationType: string | null;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { profile, updateProfile } = useProfile();
  const [currentTheme, setCurrentTheme] = useState("classic-lucy");
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [celebrationType, setCelebrationType] = useState<string | null>(null);

  // Get effects for current theme
  const effects = useMemo((): ThemeEffects => {
    const themeConfig = themeEffects[currentTheme] || {};
    return { ...defaultEffects, ...themeConfig };
  }, [currentTheme]);

  // Sync theme from profile
  useEffect(() => {
    if (profile?.theme) {
      setCurrentTheme(profile.theme);
      applyThemeClass(profile.theme);
    }
  }, [profile?.theme]);

  // Apply theme CSS class and variables
  const applyThemeClass = (themeId: string) => {
    const root = document.documentElement;
    
    // Remove all theme classes
    root.className = root.className
      .split(" ")
      .filter((c) => !c.startsWith("theme-"))
      .join(" ");
    
    // Apply new theme class
    root.classList.add(`theme-${themeId}`);
    
    // Apply CSS custom properties for effects
    const themeConfig = themeEffects[themeId] || defaultEffects;
    root.style.setProperty("--theme-glow-color", themeConfig.glowColor || defaultEffects.glowColor);
    root.style.setProperty("--theme-glow-intensity", `${themeConfig.glowIntensity || defaultEffects.glowIntensity}px`);
    root.style.setProperty("--theme-glass-blur", `${themeConfig.glassBlur || defaultEffects.glassBlur}px`);
    root.style.setProperty("--theme-primary-glow", themeConfig.primaryGlow || defaultEffects.primaryGlow);
    root.style.setProperty("--theme-secondary-glow", themeConfig.secondaryGlow || defaultEffects.secondaryGlow);
  };

  const setTheme = async (themeId: string) => {
    setCurrentTheme(themeId);
    applyThemeClass(themeId);
    
    if (profile) {
      await updateProfile.mutateAsync({ theme: themeId });
    }
  };

  const triggerCelebration = (type: "levelUp" | "achievement" | "streak" | "goal") => {
    setCelebrationType(type);
    setIsCelebrating(true);
    
    // Auto-dismiss after animation
    setTimeout(() => {
      setIsCelebrating(false);
      setCelebrationType(null);
    }, 3000);
  };

  const value: ThemeContextType = {
    currentTheme,
    effects,
    setTheme,
    triggerCelebration,
    isCelebrating,
    celebrationType,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}
