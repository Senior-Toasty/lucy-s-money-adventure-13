import { useState } from "react";
import { motion } from "framer-motion";
import { useUserThemes } from "@/hooks/useUserThemes";
import { useProfile } from "@/hooks/useProfile";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Coins, Lock, Check, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 },
};

export function ThemesTab() {
  const { profile } = useProfile();
  const { themesWithStatus, purchaseTheme, applyTheme, currentTheme } = useUserThemes();
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  const handlePurchase = async (themeId: string, cost: number) => {
    if (!profile || profile.coins < cost) {
      toast.error("Not enough coins!");
      return;
    }

    setPurchasingId(themeId);
    try {
      await purchaseTheme.mutateAsync(themeId);
      toast.success("Theme unlocked!", {
        description: "Tap on it to apply it.",
      });
    } catch (error) {
      toast.error("Failed to purchase theme");
    } finally {
      setPurchasingId(null);
    }
  };

  const handleApply = async (themeId: string) => {
    try {
      await applyTheme.mutateAsync(themeId);
      toast.success("Theme applied!");
    } catch (error) {
      toast.error("Failed to apply theme");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Palette className="w-4 h-4" />
        <h3 className="font-bold">Theme Collection</h3>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 gap-3"
      >
        {themesWithStatus.map((theme) => {
          const isActive = theme.id === currentTheme;
          const canAfford = profile && profile.coins >= theme.cost;

          return (
            <motion.div key={theme.id} variants={itemVariants}>
              <Card
                className={cn(
                  "p-4 text-center cursor-pointer transition-all relative overflow-hidden",
                  isActive && "ring-2 ring-primary",
                  !theme.unlocked && "opacity-70"
                )}
                onClick={() => {
                  if (theme.unlocked) {
                    handleApply(theme.id);
                  }
                }}
              >
                {/* Active checkmark */}
                {isActive && (
                  <motion.div
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </motion.div>
                )}

                {/* Theme Icon */}
                <motion.span
                  className="text-4xl block mb-2"
                  animate={isActive ? { 
                    scale: [1, 1.1, 1],
                  } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {theme.icon}
                </motion.span>

                {/* Theme Name */}
                <p className="font-medium text-sm mb-2">{theme.name}</p>

                {/* Status / Action */}
                {theme.unlocked ? (
                  <p className="text-2xs text-success flex items-center justify-center gap-1">
                    <Check className="w-3 h-3" />
                    {isActive ? "Active" : "Unlocked"}
                  </p>
                ) : (
                  <Button
                    size="sm"
                    variant={canAfford ? "default" : "outline"}
                    className="w-full text-xs mt-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePurchase(theme.id, theme.cost);
                    }}
                    disabled={!canAfford || purchasingId === theme.id}
                  >
                    {purchasingId === theme.id ? (
                      "Unlocking..."
                    ) : (
                      <>
                        <Lock className="w-3 h-3 mr-1" />
                        <Coins className="w-3 h-3 mr-1 text-coins" />
                        {theme.cost}
                      </>
                    )}
                  </Button>
                )}
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
