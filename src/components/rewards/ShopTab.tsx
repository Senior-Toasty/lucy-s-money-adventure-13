import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePowerups, PowerupDefinition } from "@/hooks/usePowerups";
import { useProfile } from "@/hooks/useProfile";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Coins, Clock, Sparkles, Check, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function ShopTab() {
  const { profile } = useProfile();
  const { 
    powerupDefinitions, 
    userPowerups, 
    activePowerups,
    purchasePowerup, 
    activatePowerup,
    isLoading 
  } = usePowerups();
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [activatingId, setActivatingId] = useState<string | null>(null);

  const handlePurchase = async (powerup: PowerupDefinition) => {
    if (!profile || profile.coins < powerup.cost) {
      toast.error("Not enough coins!");
      return;
    }

    setPurchasingId(powerup.id);
    try {
      await purchasePowerup.mutateAsync(powerup.id);
      toast.success(`Purchased ${powerup.name}!`, {
        description: "Check your inventory to activate it.",
      });
    } catch (error) {
      toast.error("Failed to purchase power-up");
    } finally {
      setPurchasingId(null);
    }
  };

  const handleActivate = async (userPowerupId: string) => {
    setActivatingId(userPowerupId);
    try {
      const result = await activatePowerup.mutateAsync(userPowerupId);
      toast.success(`${result.powerup.name} activated!`, {
        description: result.activeUntil 
          ? `Active for ${result.powerup.duration_hours} hours`
          : "One-time use applied",
      });
    } catch (error) {
      toast.error("Failed to activate power-up");
    } finally {
      setActivatingId(null);
    }
  };

  const getOwnedQuantity = (powerupId: string) => {
    const owned = userPowerups.find(up => up.powerup_id === powerupId);
    return owned?.quantity || 0;
  };

  const isActive = (powerupId: string) => {
    return activePowerups.some(up => up.powerup_id === powerupId);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} className="p-4 animate-pulse">
            <div className="w-12 h-12 rounded-xl bg-muted mx-auto mb-3" />
            <div className="h-4 bg-muted rounded w-3/4 mx-auto mb-2" />
            <div className="h-3 bg-muted rounded w-full mb-3" />
            <div className="h-8 bg-muted rounded" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Power-ups Grid */}
      <div>
        <h3 className="font-bold mb-3 flex items-center gap-2">
          <ShoppingBag className="w-4 h-4" />
          Power-ups
        </h3>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 gap-3"
        >
          {powerupDefinitions.map((powerup) => {
            const owned = getOwnedQuantity(powerup.id);
            const active = isActive(powerup.id);
            const canAfford = profile && profile.coins >= powerup.cost;

            return (
              <motion.div key={powerup.id} variants={itemVariants}>
                <Card className={cn(
                  "p-4 text-center transition-all relative overflow-hidden",
                  active && "ring-2 ring-primary bg-primary/5"
                )}>
                  {/* Active indicator */}
                  {active && (
                    <motion.div
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-success flex items-center justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}

                  {/* Icon */}
                  <motion.div
                    className="text-4xl mb-2"
                    animate={active ? { 
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0]
                    } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {powerup.icon}
                  </motion.div>

                  {/* Name */}
                  <h4 className="font-bold text-sm mb-1">{powerup.name}</h4>
                  
                  {/* Description */}
                  <p className="text-2xs text-muted-foreground mb-2 line-clamp-2">
                    {powerup.description}
                  </p>

                  {/* Duration */}
                  {powerup.duration_hours && (
                    <div className="flex items-center justify-center gap-1 text-2xs text-muted-foreground mb-2">
                      <Clock className="w-3 h-3" />
                      {powerup.duration_hours}h
                    </div>
                  )}

                  {/* Owned quantity */}
                  {owned > 0 && (
                    <div className="text-xs text-primary font-medium mb-2">
                      Owned: {owned}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="space-y-2">
                    {/* Purchase button */}
                    <Button
                      size="sm"
                      variant={canAfford ? "default" : "outline"}
                      className="w-full text-xs"
                      onClick={() => handlePurchase(powerup)}
                      disabled={!canAfford || purchasingId === powerup.id}
                    >
                      {purchasingId === powerup.id ? (
                        "Buying..."
                      ) : (
                        <>
                          <Coins className="w-3 h-3 mr-1 text-coins" />
                          {powerup.cost}
                        </>
                      )}
                    </Button>

                    {/* Activate button (if owned) */}
                    {owned > 0 && !active && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="w-full text-xs"
                        onClick={() => {
                          const userPowerup = userPowerups.find(
                            up => up.powerup_id === powerup.id && (up.quantity || 0) > 0
                          );
                          if (userPowerup) {
                            handleActivate(userPowerup.id);
                          }
                        }}
                        disabled={activatingId !== null}
                      >
                        {activatingId ? "Activating..." : (
                          <>
                            <Sparkles className="w-3 h-3 mr-1" />
                            Activate
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Active Power-ups */}
      {activePowerups.length > 0 && (
        <div>
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Active Power-ups
          </h3>
          <div className="space-y-2">
            {activePowerups.map((up) => (
              <Card key={up.id} className="p-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{up.powerup?.icon}</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{up.powerup?.name}</p>
                    {up.active_until && (
                      <p className="text-2xs text-muted-foreground">
                        Expires: {new Date(up.active_until).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="text-xs text-success font-medium">Active</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
