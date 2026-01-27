import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTransactions, TransactionInput } from "@/hooks/useTransactions";
import { useCategories } from "@/hooks/useCategories";
import { useProfile } from "@/hooks/useProfile";
import { useAchievementChecker } from "@/hooks/useAchievementChecker";
import { usePowerups } from "@/hooks/usePowerups";
import { XP_REWARDS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Calendar, Tag, X, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface AddTransactionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddTransactionSheet({ open, onOpenChange }: AddTransactionSheetProps) {
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const { addTransaction } = useTransactions();
  const { categories } = useCategories();
  const { addXp, addCoins, profile } = useProfile();
  const { checkAndUnlockAchievements, checkSpecialAchievement } = useAchievementChecker();
  const { getXpMultiplier, isPowerupActive } = usePowerups();

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    const input: TransactionInput = {
      type,
      amount: parseFloat(amount),
      description: description || undefined,
      notes: notes || undefined,
      category_id: selectedCategory || undefined,
      transaction_date: date,
    };

    try {
      await addTransaction.mutateAsync(input);
      
      // Calculate XP with multiplier
      const xpMultiplier = getXpMultiplier();
      const baseXp = XP_REWARDS.TRANSACTION_LOGGED;
      const earnedXp = Math.round(baseXp * xpMultiplier);
      
      // Award XP
      await addXp.mutateAsync(earnedXp);
      
      // Check for special achievements
      const hour = new Date().getHours();
      if (hour < 6) {
        checkSpecialAchievement.mutate("early_bird");
      } else if (hour >= 0 && hour < 5) {
        checkSpecialAchievement.mutate("night_owl");
      }
      
      // Check for big spender achievement
      if (parseFloat(amount) >= 1000) {
        checkSpecialAchievement.mutate("big_spender");
      }
      
      // Check general achievements
      setTimeout(() => {
        checkAndUnlockAchievements.mutate();
      }, 500);
      
      const hasBoost = xpMultiplier > 1;
      toast.success(
        <div className="flex items-center gap-2">
          <span>Transaction added!</span>
          <span className="text-xp font-bold flex items-center gap-1">
            {hasBoost && <Sparkles className="w-3 h-3" />}
            +{earnedXp} XP
            {hasBoost && <span className="text-xs text-muted-foreground">(2x)</span>}
          </span>
        </div>
      );

      // Reset form
      setAmount("");
      setDescription("");
      setNotes("");
      setSelectedCategory(null);
      setDate(new Date().toISOString().split("T")[0]);
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to add transaction");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
        <SheetHeader className="pb-4">
          <SheetTitle className="text-xl font-bold">Add Transaction</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 overflow-y-auto pb-8">
          {/* Type Toggle */}
          <div className="flex gap-2 p-1 bg-muted rounded-xl">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setType("expense")}
              className={cn(
                "flex-1 gap-2 rounded-lg transition-all",
                type === "expense" 
                  ? "bg-destructive text-destructive-foreground shadow-md" 
                  : "hover:bg-destructive/10"
              )}
            >
              <ArrowUpRight className="w-4 h-4" />
              Expense
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setType("income")}
              className={cn(
                "flex-1 gap-2 rounded-lg transition-all",
                type === "income" 
                  ? "bg-success text-success-foreground shadow-md" 
                  : "hover:bg-success/10"
              )}
            >
              <ArrowDownLeft className="w-4 h-4" />
              Income
            </Button>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <Label className="text-muted-foreground">Amount</Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                {profile?.currency === "ZAR" ? "R" : "$"}
              </span>
              <Input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-12 text-3xl font-bold h-16 text-center"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label className="text-muted-foreground">Description</Label>
            <Input
              placeholder="What was this for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-12"
            />
          </div>

          {/* Category Selection */}
          <div className="space-y-2">
            <Label className="text-muted-foreground">Category</Label>
            <div className="grid grid-cols-4 gap-2">
              <AnimatePresence>
                {categories.slice(0, 8).map((cat) => (
                  <motion.button
                    key={cat.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => setSelectedCategory(
                      selectedCategory === cat.id ? null : cat.id
                    )}
                    className={cn(
                      "flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all",
                      selectedCategory === cat.id
                        ? "border-primary bg-primary/10 shadow-md"
                        : "border-border hover:border-primary/50"
                    )}
                    style={{
                      backgroundColor: selectedCategory === cat.id 
                        ? `${cat.color}15` 
                        : undefined,
                    }}
                  >
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="text-2xs text-muted-foreground truncate w-full text-center">
                      {cat.name.split(" ")[0]}
                    </span>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label className="text-muted-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Date
            </Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-12"
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label className="text-muted-foreground">Notes (optional)</Label>
            <Textarea
              placeholder="Add any additional notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          {/* Submit Button */}
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              onClick={handleSubmit}
              disabled={addTransaction.isPending}
              className={cn(
                "w-full h-14 text-lg font-bold rounded-xl shadow-lg",
                type === "expense"
                  ? "bg-destructive hover:bg-destructive/90"
                  : "bg-success hover:bg-success/90"
              )}
            >
              {addTransaction.isPending ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                />
              ) : (
                `Add ${type === "expense" ? "Expense" : "Income"}`
              )}
            </Button>
          </motion.div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
