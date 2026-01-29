import { useState } from "react";
import { motion } from "framer-motion";
import { useUserThemes } from "@/hooks/useUserThemes";
import { useTheme } from "@/contexts/ThemeContext";
import { Check, Palette, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.03 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 },
};

export function ThemesTab() {
  const { categories, getThemesByCategory, applyTheme, currentTheme } = useUserThemes();
  const { setTheme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState("Core");

  const handleApply = async (themeId: string) => {
    try {
      // Apply theme context immediately for instant visual feedback
      setTheme(themeId);
      await applyTheme.mutateAsync(themeId);
      toast.success("Theme applied!");
    } catch (error) {
      toast.error("Failed to apply theme");
    }
  };

  const themesInCategory = getThemesByCategory(selectedCategory);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-primary animate-pulse" />
        <h3 className="font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">Theme Collection</h3>
        <span className="text-xs text-primary ml-auto font-medium">All Free!</span>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((category) => (
          <motion.button
            key={category}
            onClick={() => setSelectedCategory(category)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-300",
              selectedCategory === category
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                : "bg-card/80 backdrop-blur-sm border border-border/50 hover:border-primary/50 hover:bg-card"
            )}
          >
            {category}
          </motion.button>
        ))}
      </div>

      {/* Themes Grid */}
      <motion.div
        key={selectedCategory}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-3 gap-2"
      >
        {themesInCategory.map((theme) => {
          const isActive = theme.id === currentTheme;

          return (
            <motion.div key={theme.id} variants={itemVariants}>
              <motion.div
                className={cn(
                  "p-3 text-center cursor-pointer transition-all relative overflow-hidden rounded-xl",
                  "bg-card/80 backdrop-blur-md border border-border/50",
                  "hover:shadow-lg hover:shadow-primary/20 hover:border-primary/50",
                  isActive && "ring-2 ring-primary shadow-lg shadow-primary/30"
                )}
                onClick={() => handleApply(theme.id)}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Active checkmark */}
                {isActive && (
                  <motion.div
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-lg"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </motion.div>
                )}

                {/* Shimmer effect on active */}
                {isActive && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent"
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                )}

                {/* Theme Icon */}
                <motion.span
                  className="text-2xl block mb-1"
                  animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {theme.icon}
                </motion.span>

                {/* Theme Name */}
                <p className="text-2xs font-medium truncate text-foreground/90">{theme.name}</p>
              </motion.div>
            </motion.div>
          );
        })}
      </motion.div>

      <p className="text-center text-xs text-muted-foreground">
        Tap any theme to apply it instantly!
      </p>
    </div>
  );
}
