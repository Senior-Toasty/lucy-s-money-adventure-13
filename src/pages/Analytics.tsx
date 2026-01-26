import { useEffect } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useTransactions } from "@/hooks/useTransactions";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LucyMascot } from "@/components/lucy/LucyMascot";
import { 
  PieChart,
  TrendingUp,
  TrendingDown,
  Calendar
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CURRENCIES } from "@/lib/constants";
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";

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

export default function Analytics() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { transactions, isLoading, totalIncome, totalExpenses, balance } = useTransactions();
  const { profile } = useProfile();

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
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </AppLayout>
    );
  }

  const currency = CURRENCIES.find(c => c.code === profile?.currency) || CURRENCIES[0];

  // Calculate spending by category
  const expensesByCategory = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, tx) => {
      const categoryName = tx.category?.name || "Other";
      const categoryColor = tx.category?.color || "#6b7280";
      const categoryIcon = tx.category?.icon || "📦";
      
      if (!acc[categoryName]) {
        acc[categoryName] = { name: categoryName, value: 0, color: categoryColor, icon: categoryIcon };
      }
      acc[categoryName].value += Number(tx.amount);
      return acc;
    }, {} as Record<string, { name: string; value: number; color: string; icon: string }>);

  const categoryData = Object.values(expensesByCategory)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // Calculate daily spending for the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split("T")[0];
  });

  const dailyData = last7Days.map(date => {
    const dayTransactions = transactions.filter(t => t.transaction_date === date);
    const income = dayTransactions.filter(t => t.type === "income").reduce((sum, t) => sum + Number(t.amount), 0);
    const expenses = dayTransactions.filter(t => t.type === "expense").reduce((sum, t) => sum + Number(t.amount), 0);
    
    return {
      date: new Date(date).toLocaleDateString(undefined, { weekday: "short" }),
      income,
      expenses,
    };
  });

  // Calculate stats
  const avgDailySpending = totalExpenses / 30; // Rough monthly average
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  return (
    <AppLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-4 space-y-6"
      >
        {/* Header */}
        <motion.div variants={itemVariants}>
          <h1 className="text-2xl font-display font-bold">Analytics</h1>
          <p className="text-muted-foreground text-sm">Your financial overview</p>
        </motion.div>

        {/* Summary Stats */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Savings Rate</p>
              <p className={cn(
                "text-2xl font-bold",
                savingsRate >= 20 ? "text-success" : savingsRate >= 0 ? "text-warning" : "text-destructive"
              )}>
                {savingsRate.toFixed(1)}%
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Avg Daily</p>
              <p className="text-2xl font-bold">
                {currency.symbol}{avgDailySpending.toFixed(0)}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Spending by Category */}
        {categoryData.length > 0 && (
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-primary" />
                  Spending by Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => `${currency.symbol}${value.toLocaleString()}`}
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "0.5rem",
                        }}
                      />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {categoryData.map((cat) => (
                    <div key={cat.name} className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-sm truncate">{cat.icon} {cat.name}</span>
                      <span className="text-sm text-muted-foreground ml-auto">
                        {currency.symbol}{cat.value.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Weekly Trend */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Last 7 Days
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData}>
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      hide 
                    />
                    <Tooltip
                      formatter={(value: number) => `${currency.symbol}${value.toLocaleString()}`}
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.5rem",
                      }}
                    />
                    <Bar 
                      dataKey="income" 
                      name="Income"
                      fill="hsl(var(--success))" 
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      dataKey="expenses" 
                      name="Expenses"
                      fill="hsl(var(--destructive))" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Insights */}
        <motion.div variants={itemVariants}>
          <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <LucyMascot expression="thinking" size="sm" animate={false} />
                <div>
                  <h3 className="font-bold mb-1">Lucy's Insight 💡</h3>
                  <p className="text-sm text-muted-foreground">
                    {savingsRate >= 20 
                      ? "Amazing! You're saving more than 20% of your income. Keep it up! 🎉"
                      : savingsRate >= 10
                      ? "Good progress! Try to push your savings rate above 20% for faster wealth building."
                      : savingsRate >= 0
                      ? "You're breaking even. Let's find some areas to cut back and boost those savings!"
                      : "You're spending more than you earn. Let's create a budget to get back on track!"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Empty State */}
        {transactions.length === 0 && (
          <Card className="p-8 text-center">
            <LucyMascot expression="excited" size="lg" className="mx-auto mb-4" />
            <h3 className="text-lg font-bold mb-2">No data yet!</h3>
            <p className="text-muted-foreground text-sm">
              Start adding transactions to see your spending analytics.
            </p>
          </Card>
        )}
      </motion.div>
    </AppLayout>
  );
}
