import { motion } from "framer-motion";
import { useAchievements } from "@/hooks/useAchievements";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Lock, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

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

const rarityColors = {
  common: "from-gray-400 to-gray-500",
  uncommon: "from-green-400 to-green-600",
  rare: "from-blue-400 to-blue-600",
  epic: "from-purple-400 to-purple-600",
  legendary: "from-yellow-400 to-orange-500",
};

const rarityBgColors = {
  common: "bg-gray-500/10",
  uncommon: "bg-green-500/10",
  rare: "bg-blue-500/10",
  epic: "bg-purple-500/10",
  legendary: "bg-yellow-500/10",
};

export function AchievementsTab() {
  const { 
    unlockedAchievements, 
    lockedAchievements, 
    totalUnlocked, 
    totalAchievements,
    progress: achievementProgress,
  } = useAchievements();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4" />
          <h3 className="font-bold">Achievements</h3>
        </div>
        <span className="text-sm text-muted-foreground">
          {totalUnlocked}/{totalAchievements} ({achievementProgress}%)
        </span>
      </div>
      
      <Progress 
        value={achievementProgress} 
        className="h-2 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-secondary" 
      />

      {/* Unlocked Achievements */}
      {unlockedAchievements.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-success">✓ Unlocked ({unlockedAchievements.length})</p>
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-3 gap-3"
          >
            {unlockedAchievements.map((achievement) => (
              <motion.div key={achievement.id} variants={itemVariants}>
                <Card className={cn(
                  "p-3 text-center cursor-pointer hover:shadow-md transition-all",
                  rarityBgColors[achievement.rarity]
                )}>
                  <motion.div 
                    className={cn(
                      "w-12 h-12 mx-auto rounded-full flex items-center justify-center text-2xl bg-gradient-to-br shadow-md",
                      rarityColors[achievement.rarity]
                    )}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                    {achievement.icon}
                  </motion.div>
                  <p className="text-xs font-medium mt-2 truncate">{achievement.name}</p>
                  <p className="text-2xs text-muted-foreground capitalize">{achievement.rarity}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}

      {/* Locked Achievements */}
      {lockedAchievements.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">🔒 Locked ({lockedAchievements.length})</p>
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-3 gap-3"
          >
            {lockedAchievements.slice(0, 12).map((achievement) => (
              <motion.div key={achievement.id} variants={itemVariants}>
                <Card className="p-3 text-center opacity-50 hover:opacity-70 transition-opacity">
                  <div className="w-12 h-12 mx-auto rounded-full flex items-center justify-center text-2xl bg-muted">
                    <Lock className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <p className="text-xs font-medium mt-2 truncate">{achievement.name}</p>
                  <p className="text-2xs text-muted-foreground line-clamp-1">
                    {achievement.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
          
          {lockedAchievements.length > 12 && (
            <p className="text-center text-sm text-muted-foreground">
              +{lockedAchievements.length - 12} more to unlock
            </p>
          )}
        </div>
      )}

      {/* Empty state */}
      {unlockedAchievements.length === 0 && lockedAchievements.length === 0 && (
        <Card className="p-8 text-center">
          <Trophy className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-bold mb-2">No achievements yet</h3>
          <p className="text-sm text-muted-foreground">
            Start tracking your finances to unlock achievements!
          </p>
        </Card>
      )}
    </div>
  );
}
