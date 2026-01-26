import { useEffect } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useTransactions } from "@/hooks/useTransactions";
import { useCategories } from "@/hooks/useCategories";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { LucyMascot } from "@/components/lucy/LucyMascot";
import { 
  Search, 
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  MoreVertical
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CURRENCIES } from "@/lib/constants";
import { useState } from "react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
};

export default function Transactions() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { transactions, isLoading, totalIncome, totalExpenses } = useTransactions();
  const { profile } = useProfile();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");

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
          <Skeleton className="h-20 w-full rounded-2xl" />
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      </AppLayout>
    );
  }

  const currency = CURRENCIES.find(c => c.code === profile?.currency) || CURRENCIES[0];

  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = 
      tx.description?.toLowerCase().includes(search.toLowerCase()) ||
      tx.category?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || tx.type === filter;
    return matchesSearch && matchesFilter;
  });

  // Group transactions by date
  const groupedTransactions = filteredTransactions.reduce((groups, tx) => {
    const date = tx.transaction_date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(tx);
    return groups;
  }, {} as Record<string, typeof transactions>);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateStr === today.toISOString().split("T")[0]) {
      return "Today";
    }
    if (dateStr === yesterday.toISOString().split("T")[0]) {
      return "Yesterday";
    }
    return date.toLocaleDateString(undefined, { 
      weekday: "long", 
      month: "short", 
      day: "numeric" 
    });
  };

  return (
    <AppLayout>
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold">Transactions</h1>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-gradient-to-br from-success/10 to-transparent border-success/20">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 text-success mb-1">
                <ArrowDownLeft className="w-4 h-4" />
                <span className="text-xs font-medium">Income</span>
              </div>
              <p className="text-lg font-bold text-success">
                {currency.symbol}{totalIncome.toLocaleString()}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-destructive/10 to-transparent border-destructive/20">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 text-destructive mb-1">
                <ArrowUpRight className="w-4 h-4" />
                <span className="text-xs font-medium">Expenses</span>
              </div>
              <p className="text-lg font-bold text-destructive">
                {currency.symbol}{totalExpenses.toLocaleString()}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search & Filter */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 rounded-xl"
            />
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex gap-2">
          {(["all", "income", "expense"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-all",
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Transactions List */}
        {filteredTransactions.length === 0 ? (
          <Card className="p-8 text-center">
            <LucyMascot expression="thinking" size="lg" className="mx-auto mb-4" />
            <h3 className="text-lg font-bold mb-2">No transactions found</h3>
            <p className="text-muted-foreground text-sm">
              {search ? "Try a different search term" : "Start by adding your first transaction!"}
            </p>
          </Card>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {Object.entries(groupedTransactions).map(([date, txs]) => (
              <div key={date} className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground px-1">
                  {formatDate(date)}
                </p>
                <div className="space-y-2">
                  {txs.map((tx) => (
                    <motion.div key={tx.id} variants={itemVariants}>
                      <Card className="hover:shadow-md transition-shadow">
                        <CardContent className="p-3 flex items-center gap-3">
                          <div 
                            className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0"
                            style={{ 
                              backgroundColor: tx.category?.color 
                                ? `${tx.category.color}20` 
                                : "hsl(var(--muted))" 
                            }}
                          >
                            {tx.category?.icon || (tx.type === "income" ? "💰" : "💸")}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">
                              {tx.description || tx.category?.name || (tx.type === "income" ? "Income" : "Expense")}
                            </p>
                            <p className="text-2xs text-muted-foreground">
                              {tx.category?.name}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={cn(
                              "font-bold",
                              tx.type === "income" ? "text-success" : "text-destructive"
                            )}>
                              {tx.type === "income" ? "+" : "-"}{currency.symbol}{Number(tx.amount).toLocaleString()}
                            </p>
                            {tx.xp_earned > 0 && (
                              <p className="text-2xs text-xp">+{tx.xp_earned} XP</p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
