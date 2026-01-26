import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGoals, GoalInput } from "@/hooks/useGoals";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LucyMascot } from "@/components/lucy/LucyMascot";
import { 
  Target, 
  Plus, 
  Trophy,
  Calendar,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CURRENCIES } from "@/lib/constants";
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

const goalIcons = ["🎯", "🏠", "✈️", "🚗", "💍", "🎓", "💻", "📱", "🎸", "🏋️", "🎮", "📚"];
const goalColors = ["#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#f97316", "#eab308"];

export default function Goals() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { goals, activeGoals, completedGoals, isLoading, addGoal, contributeToGoal } = useGoals();
  const { profile, addXp, addCoins } = useProfile();
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showContribute, setShowContribute] = useState<string | null>(null);
  
  // Add goal form
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("🎯");
  const [selectedColor, setSelectedColor] = useState("#10b981");

  // Contribute form
  const [contributeAmount, setContributeAmount] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  if (authLoading || isLoading) {
    return (
      <AppLayout>
        <div className="p-4 space-y-4">
          <Skeleton className="h-12 w-full rounded-xl" />
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      </AppLayout>
    );
  }

  const currency = CURRENCIES.find(c => c.code === profile?.currency) || CURRENCIES[0];

  const handleAddGoal = async () => {
    if (!goalName.trim() || !targetAmount) {
      toast.error("Please fill in all required fields");
      return;
    }

    const input: GoalInput = {
      name: goalName,
      target_amount: parseFloat(targetAmount),
      deadline: deadline || undefined,
      icon: selectedIcon,
      color: selectedColor,
    };

    try {
      await addGoal.mutateAsync(input);
      toast.success("Goal created! 🎯");
      setShowAddGoal(false);
      setGoalName("");
      setTargetAmount("");
      setDeadline("");
    } catch (error) {
      toast.error("Failed to create goal");
    }
  };

  const handleContribute = async (goalId: string) => {
    if (!contributeAmount || parseFloat(contributeAmount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    try {
      const result = await contributeToGoal.mutateAsync({
        goalId,
        amount: parseFloat(contributeAmount),
      });

      if (result.completed) {
        await addXp.mutateAsync(500);
        await addCoins.mutateAsync(100);
        toast.success(
          <div className="space-y-1">
            <p className="font-bold">🎉 Goal Completed!</p>
            <p className="text-sm">+500 XP • +100 Coins</p>
          </div>
        );
      } else {
        await addXp.mutateAsync(15);
        toast.success("Contribution added! +15 XP");
      }

      setShowContribute(null);
      setContributeAmount("");
    } catch (error) {
      toast.error("Failed to add contribution");
    }
  };

  return (
    <AppLayout>
      <div className="p-4 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold">Goals</h1>
          <Sheet open={showAddGoal} onOpenChange={setShowAddGoal}>
            <SheetTrigger asChild>
              <Button size="sm" className="gap-2 rounded-xl">
                <Plus className="w-4 h-4" />
                New Goal
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[80vh] rounded-t-3xl">
              <SheetHeader>
                <SheetTitle>Create a Goal</SheetTitle>
              </SheetHeader>
              <div className="space-y-6 mt-6">
                <div className="space-y-2">
                  <Label>Goal Name</Label>
                  <Input
                    placeholder="e.g., Vacation Fund"
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Target Amount</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground">
                      {currency.symbol}
                    </span>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Deadline (optional)</Label>
                  <Input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Icon</Label>
                  <div className="grid grid-cols-6 gap-2">
                    {goalIcons.map((icon) => (
                      <button
                        key={icon}
                        onClick={() => setSelectedIcon(icon)}
                        className={cn(
                          "w-12 h-12 rounded-xl border-2 text-2xl transition-all",
                          selectedIcon === icon
                            ? "border-primary bg-primary/10"
                            : "border-border"
                        )}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Color</Label>
                  <div className="flex gap-2">
                    {goalColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={cn(
                          "w-10 h-10 rounded-full border-4 transition-all",
                          selectedColor === color
                            ? "border-foreground"
                            : "border-transparent"
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleAddGoal}
                  disabled={addGoal.isPending}
                  className="w-full h-14 text-lg font-bold rounded-xl"
                >
                  {addGoal.isPending ? "Creating..." : "Create Goal"}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Active Goals */}
        {activeGoals.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Active Goals ({activeGoals.length})
            </h2>
            {activeGoals.map((goal) => {
              const progress = (Number(goal.current_amount) / Number(goal.target_amount)) * 100;
              const remaining = Number(goal.target_amount) - Number(goal.current_amount);
              
              return (
                <motion.div key={goal.id} variants={itemVariants}>
                  <Card className="overflow-hidden">
                    <div 
                      className="h-1"
                      style={{ 
                        background: `linear-gradient(90deg, ${goal.color} ${progress}%, transparent ${progress}%)` 
                      }}
                    />
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div 
                          className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                          style={{ backgroundColor: `${goal.color}20` }}
                        >
                          {goal.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold truncate">{goal.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {currency.symbol}{Number(goal.current_amount).toLocaleString()} of {currency.symbol}{Number(goal.target_amount).toLocaleString()}
                          </p>
                          <Progress 
                            value={progress} 
                            className="h-2 mt-2"
                          />
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-sm font-medium">{Math.round(progress)}%</span>
                            {goal.deadline && (
                              <span className="text-2xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(goal.deadline).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <Sheet 
                        open={showContribute === goal.id} 
                        onOpenChange={(open) => setShowContribute(open ? goal.id : null)}
                      >
                        <SheetTrigger asChild>
                          <Button 
                            variant="outline" 
                            className="w-full mt-4 gap-2"
                            style={{ borderColor: goal.color, color: goal.color }}
                          >
                            <Sparkles className="w-4 h-4" />
                            Add Contribution
                          </Button>
                        </SheetTrigger>
                        <SheetContent side="bottom" className="rounded-t-3xl">
                          <SheetHeader>
                            <SheetTitle>Contribute to {goal.name}</SheetTitle>
                          </SheetHeader>
                          <div className="space-y-4 mt-6">
                            <p className="text-center text-muted-foreground">
                              {currency.symbol}{remaining.toLocaleString()} remaining to reach your goal
                            </p>
                            <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                                {currency.symbol}
                              </span>
                              <Input
                                type="number"
                                placeholder="0.00"
                                value={contributeAmount}
                                onChange={(e) => setContributeAmount(e.target.value)}
                                className="pl-12 text-2xl h-16 text-center"
                              />
                            </div>
                            <Button
                              onClick={() => handleContribute(goal.id)}
                              disabled={contributeToGoal.isPending}
                              className="w-full h-14 text-lg font-bold rounded-xl"
                              style={{ backgroundColor: goal.color }}
                            >
                              {contributeToGoal.isPending ? "Adding..." : "Add Contribution"}
                            </Button>
                          </div>
                        </SheetContent>
                      </Sheet>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Completed Goals */}
        {completedGoals.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-coins" />
              Completed ({completedGoals.length})
            </h2>
            {completedGoals.map((goal) => (
              <motion.div key={goal.id} variants={itemVariants}>
                <Card className="opacity-80">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                      style={{ backgroundColor: `${goal.color}20` }}
                    >
                      {goal.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium line-through">{goal.name}</h3>
                      <p className="text-sm text-success">
                        ✓ {currency.symbol}{Number(goal.target_amount).toLocaleString()} saved!
                      </p>
                    </div>
                    <Trophy className="w-6 h-6 text-coins" />
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Empty State */}
        {goals.length === 0 && (
          <Card className="p-8 text-center">
            <LucyMascot expression="excited" size="lg" className="mx-auto mb-4" />
            <h3 className="text-lg font-bold mb-2">Set your first goal!</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Goals help you save for what matters most. What are you saving for?
            </p>
            <Button onClick={() => setShowAddGoal(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Create Goal
            </Button>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
