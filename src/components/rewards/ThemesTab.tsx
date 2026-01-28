import { useState } from "react";
import { motion } from "framer-motion";
import { useUserThemes } from "@/hooks/useUserThemes";
import { useProfile } from "@/hooks/useProfile";
import { Card } from "@/components/ui/card";
import { Check, Palette } from "lucide-react";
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
  const { profile } = useProfile();
  const { categories, getThemesByCategory, applyTheme, currentTheme } = useUserThemes();
  const [selectedCategory, setSelectedCategory] = useState("Core");

  const handleApply = async (themeId: string) => {
    try {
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
        <Palette className="w-4 h-4" />
        <h3 className="font-bold">Theme Collection</h3>
        <span className="text-xs text-muted-foreground ml-auto">All Free!</span>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all",
              selectedCategory === category
                ? "bg-primary text-primary-foreground"
                : "bg-muted hover:bg-muted/80"
            )}
          >
            {category}
          </button>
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
              <Card
                className={cn(
                  "p-3 text-center cursor-pointer transition-all relative overflow-hidden",
                  isActive && "ring-2 ring-primary"
                )}
                onClick={() => handleApply(theme.id)}
              >
                {/* Active checkmark */}
                {isActive && (
                  <motion.div
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </motion.div>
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
                <p className="text-2xs font-medium truncate">{theme.name}</p>
              </Card>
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
