import { History, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useGoalContributions } from "@/hooks/useGoalContributions";
import { formatCents, fromDbAmount } from "@/lib/money";

interface GoalHistorySheetProps {
  goalId: string;
  goalName: string;
  currencyCode: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GoalHistorySheet({
  goalId,
  goalName,
  currencyCode,
  open,
  onOpenChange,
}: GoalHistorySheetProps) {
  const { entries, isLoading, error } = useGoalContributions(open ? goalId : null);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1">
          <History className="w-3 h-3" />
          History
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-3xl max-h-[80vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{goalName} — history</SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-3 pb-4">
          {isLoading && (
            <>
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </>
          )}

          {error && (
            <p className="text-sm text-destructive">Could not load this goal's history.</p>
          )}

          {!isLoading && !error && entries.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">
              No contributions or withdrawals yet.
            </p>
          )}

          {entries.map((entry) => {
            const withdrawal = entry.entry_type === "withdrawal";
            const cents = fromDbAmount(entry.amount) * (withdrawal ? -1 : 1);

            return (
              <div
                key={entry.id}
                className="flex items-center gap-3 rounded-xl border border-border p-3"
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    withdrawal ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"
                  }`}
                >
                  {withdrawal ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {withdrawal ? "Withdrawal" : "Contribution"}
                  </p>
                  <p className="text-2xs text-muted-foreground truncate">
                    {entry.note || "No note"}
                  </p>
                  <p className="text-2xs text-muted-foreground">
                    {new Date(entry.created_at).toLocaleString()}
                  </p>
                </div>
                <span className={`font-bold ${withdrawal ? "text-destructive" : "text-success"}`}>
                  {withdrawal ? "−" : "+"}
                  {formatCents(Math.abs(cents), currencyCode)}
                </span>
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
