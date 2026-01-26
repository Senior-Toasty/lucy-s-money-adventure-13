import { ReactNode, useState } from "react";
import { BottomNav } from "./BottomNav";
import { AddTransactionSheet } from "@/components/transactions/AddTransactionSheet";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: ReactNode;
  className?: string;
  showNav?: boolean;
}

export function AppLayout({ children, className, showNav = true }: AppLayoutProps) {
  const [showAddTransaction, setShowAddTransaction] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <main 
        className={cn(
          "pb-24 safe-top safe-left safe-right",
          className
        )}
      >
        {children}
      </main>

      {showNav && (
        <>
          <BottomNav onAddClick={() => setShowAddTransaction(true)} />
          <AddTransactionSheet 
            open={showAddTransaction} 
            onOpenChange={setShowAddTransaction} 
          />
        </>
      )}
    </div>
  );
}
