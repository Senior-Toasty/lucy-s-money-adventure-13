import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGoals, GoalInput, Goal } from "@/hooks/useGoals";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { CircularProgress } from "@/components/goals/CircularProgress";
import { GoalHistorySheet } from "@/components/goals/GoalHistorySheet";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LucyMascot } from "@/components/lucy/LucyMascot";
import { 
  Target,
  Plus,
  Trophy,
  Calendar,
  Sparkles,
  Pencil,
  Archive,
  RotateCcw,
  Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCents, fromDbAmount, parseMoneyToCents, progressPercent, remainingCents } from "@/lib/money";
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
  const {
    goals,
    activeGoals,
    completedGoals,
    cancelledGoals,
    isLoading,
    addGoal,
    updateGoal,
    contributeToGoal,
    withdrawFromGoal,
    archiveGoal,
    restoreGoal,
  } = useGoals();
  const { profile } = useProfile();
  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [showContribute, setShowContribute] = useState<string | null>(null);
  const [showWithdraw, setShowWithdraw] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState<string | null>(null);

  // Goal editor form
  const [goalName, setGoalName] = useState("");
  const [goalDescription, setGoalDescription] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("🎯");
  const [selectedColor, setSelectedColor] = useState("#10b981");

  // Ledger forms
  const [contributeAmount, setContributeAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");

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

  const currencyCode = profile?.currency || "USD";

  const resetGoalForm = () => {
    setEditingGoal(null);
    setGoalName("");
    setGoalDescription("");
    setTargetAmount("");
    setDeadline("");
    setSelectedIcon("🎯");
    setSelectedColor("#10b981");
  };

  const openCreateGoal = () => {
    resetGoalForm();
    setShowGoalEditor(true);
  };

  const openEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setGoalName(goal.name);
    setGoalDescription(goal.description || "");
    setTargetAmount((fromDbAmount(goal.target_amount) / 100).toFixed(2));
    setDeadline(goal.deadline || "");
    setSelectedIcon(goal.icon);
    setSelectedColor(goal.color);
    setShowGoalEditor(true);
  };

  const handleSaveGoal = async () => {
    const targetCents = parseMoneyToCents(targetAmount);
    if (!goalName.trim() || targetCents === null || targetCents <= 0) {
      toast.error("Enter a name and a valid target amount");
      return;
    }

    const input: GoalInput = {
      name: goalName.trim(),
      description: goalDescription.trim() || undefined,
      target_amount: targetCents / 100,
      deadline: deadline || undefined,
      icon: selectedIcon,
      color: selectedColor,
    };

    try {
      if (editingGoal) {
        await updateGoal.mutateAsync({ id: editingGoal.id, ...input });
        toast.success("Goal updated");
      } else {
        await addGoal.mutateAsync(input);
        toast.success("Goal created! 🎯");
      }
      setShowGoalEditor(false);
      resetGoalForm();
    } catch (error) {
      toast.error(editingGoal ? "Failed to update goal" : "Failed to create goal");
    }
  };

  const handleArchiveGoal = async (id: string) => {
    try {
      await archiveGoal.mutateAsync(id);
      toast.success("Goal archived — its contribution history is kept");
    } catch (error) {
      toast.error("Failed to archive goal");
    }
  };

  const handleRestoreGoal = async (id: string) => {
    try {
      await restoreGoal.mutateAsync(id);
      toast.success("Goal restored");
    } catch (error) {
      toast.error("Failed to restore goal");
    }
  };

  const handleContribute = async (goalId: string) => {
    const amountCents = parseMoneyToCents(contributeAmount);
    if (amountCents === null || amountCents <= 0) {
      toast.error("Enter an amount greater than zero with up to two decimals");
      return;
    }

    try {
      const result = await contributeToGoal.mutateAsync({
        goalId,
        amount: amountCents / 100,
      });

      if (result.completed) {
        toast.success(
          <div className="space-y-1">
            <p className="font-bold">🎉 Goal Completed!</p>
            <p className="text-sm">+{result.xp_earned} XP • +{result.coins_earned} Coins</p>
          </div>
        );
      } else {
        toast.success(`Contribution added! +${result.xp_earned} XP`);
      }

      setShowContribute(null);
      setContributeAmount("");
    } catch (error) {
      toast.error("Failed to add contribution");
    }
  };

  const handleWithdraw = async (goal: Goal) => {
    const amountCents = parseMoneyToCents(withdrawAmount);
    const availableCents = fromDbAmount(goal.current_amount);

    if (amountCents === null || amountCents <= 0) {
      toast.error("Enter an amount greater than zero with up to two decimals");
      return;
    }
    if (amountCents > availableCents) {
      toast.error(`You can withdraw at most ${formatCents(availableCents, currencyCode)}`);
      return;
    }

    try {
      await withdrawFromGoal.mutateAsync({
        goalId: goal.id,
        amount: amountCents / 100,
      });
      toast.success(`Withdrew ${formatCents(amountCents, currencyCode)} from ${goal.name}`);
      setShowWithdraw(null);
      setWithdrawAmount("");
    } catch (error) {
      toast.error("Failed to withdraw — check the available balance and try again");
    }
  };

  return (
    <AppLayout>
      <div className="p-4 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold">Goals</h1>
          <Button size="sm" onClick={openCreateGoal} className="gap-2 rounded-xl">
            <Plus className="w-4 h-4" />
            New Goal
          </Button>

          <Sheet open={showGoalEditor} onOpenChange={setShowGoalEditor}>
            <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl overflow-y-auto">
              <SheetHeader>
                <SheetTitle>{editingGoal ? "Edit Goal" : "Create a Goal"}</SheetTitle>
              </SheetHeader>
              <div className="space-y-5 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="goal-name">Goal Name</Label>
                  <Input
                    id="goal-name"
                    placeholder="e.g., Vacation Fund"
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goal-description">Description (optional)</Label>
                  <Textarea
                    id="goal-description"
                    placeholder="What are you saving for?"
                    value={goalDescription}
                    onChange={(e) => setGoalDescription(e.target.value)}
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goal-target">Target Amount</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground">
                      {currencyCode}
                    </span>
                    <Input
                      id="goal-target"
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      className="pl-14 h-12"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goal-deadline">Deadline (optional)</Label>
                  <Input
                    id="goal-deadline"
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
                        type="button"
                        aria-label={`Use ${icon} icon`}
                        aria-pressed={selectedIcon === icon}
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
                        type="button"
                        aria-label={`Use ${color} color`}
                        aria-pressed={selectedColor === color}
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
                  onClick={handleSaveGoal}
                  disabled={addGoal.isPending || updateGoal.isPending}
                  className="w-full h-14 text-lg font-bold rounded-xl"
                >
                  {editingGoal ? "Save Changes" : "Create Goal"}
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
              const currentCents = fromDbAmount(goal.current_amount);
              const targetCents = fromDbAmount(goal.target_amount);
              const progress = progressPercent(currentCents, targetCents);
              const remaining = remainingCents(currentCents, targetCents);

              return (
                <motion.div key={goal.id} variants={itemVariants}>
                  <Card className="overflow-hidden">
                    <div
                      className="h-1"
                      style={{
                        background: `linear-gradient(90deg, ${goal.color} ${progress}%, transparent ${progress}%)`,
                      }}
                    />
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <CircularProgress
                          value={progress}
                          size={88}
                          stroke={8}
                          color={goal.color}
                          icon={<span aria-hidden="true">{goal.icon}</span>}
                          label={`${goal.name} progress`}
                          caption={formatCents(remaining, currencyCode)}
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold truncate">{goal.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {formatCents(currentCents, currencyCode)} of {formatCents(targetCents, currencyCode)}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-sm font-medium">{Math.round(progress)}% saved</span>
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
                              {formatCents(remaining, currencyCode)} remaining to reach your goal
                            </p>
                            <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                                {currencyCode}
                              </span>
                              <Input
                                type="number"
                                inputMode="decimal"
                                step="0.01"
                                min="0.01"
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

                      <Sheet
                        open={showWithdraw === goal.id}
                        onOpenChange={(open) => setShowWithdraw(open ? goal.id : null)}
                      >
                        <div className="flex gap-2 mt-2">
                          <SheetTrigger asChild>
                            <Button variant="ghost" size="sm" className="gap-1">
                              <Minus className="w-3 h-3" />
                              Withdraw
                            </Button>
                          </SheetTrigger>
                          <GoalHistorySheet
                            goalId={goal.id}
                            goalName={goal.name}
                            currencyCode={currencyCode}
                            open={showHistory === goal.id}
                            onOpenChange={(open) => setShowHistory(open ? goal.id : null)}
                          />
                          <Button variant="ghost" size="sm" onClick={() => openEditGoal(goal)} className="gap-1">
                            <Pencil className="w-3 h-3" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleArchiveGoal(goal.id)}
                            disabled={archiveGoal.isPending}
                            className="gap-1"
                          >
                            <Archive className="w-3 h-3" />
                            Archive
                          </Button>
                        </div>
                        <SheetContent side="bottom" className="rounded-t-3xl">
                          <SheetHeader>
                            <SheetTitle>Withdraw from {goal.name}</SheetTitle>
                          </SheetHeader>
                          <div className="space-y-4 mt-6">
                            <p className="text-center text-muted-foreground">
                              {formatCents(currentCents, currencyCode)} available to withdraw
                            </p>
                            <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                                {currencyCode}
                              </span>
                              <Input
                                type="number"
                                inputMode="decimal"
                                step="0.01"
                                min="0.01"
                                max={(currentCents / 100).toFixed(2)}
                                placeholder="0.00"
                                value={withdrawAmount}
                                onChange={(e) => setWithdrawAmount(e.target.value)}
                                className="pl-12 text-2xl h-16 text-center"
                              />
                            </div>
                            <Button
                              variant="destructive"
                              onClick={() => handleWithdraw(goal)}
                              disabled={withdrawFromGoal.isPending || currentCents <= 0}
                              className="w-full h-14 text-lg font-bold rounded-xl"
                            >
                              {withdrawFromGoal.isPending ? "Withdrawing..." : "Withdraw Savings"}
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
                        ✓ {formatCents(fromDbAmount(goal.target_amount), currencyCode)} saved!
                      </p>
                    </div>
                    <Trophy className="w-6 h-6 text-coins" />
                    <div className="flex flex-col gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${goal.name}`}
                        onClick={() => openEditGoal(goal)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Archive ${goal.name}`}
                        onClick={() => handleArchiveGoal(goal.id)}
                        disabled={archiveGoal.isPending}
                      >
                        <Archive className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Archived Goals — history is intentionally kept */}
        {cancelledGoals.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Archive className="w-5 h-5 text-muted-foreground" />
              Archived ({cancelledGoals.length})
            </h2>
            {cancelledGoals.map((goal) => (
              <motion.div key={goal.id} variants={itemVariants}>
                <Card className="opacity-70">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                      style={{ backgroundColor: `${goal.color}20` }}
                    >
                      {goal.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{goal.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {formatCents(fromDbAmount(goal.current_amount), currencyCode)} saved before archiving
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRestoreGoal(goal.id)}
                      disabled={restoreGoal.isPending}
                      className="gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Restore
                    </Button>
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
            <Button onClick={openCreateGoal} className="gap-2">
              <Plus className="w-4 h-4" />
              Create Goal
            </Button>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
