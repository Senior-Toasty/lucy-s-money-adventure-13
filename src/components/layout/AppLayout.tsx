import { ReactNode, useState } from "react";
import { motion } from "framer-motion";
import { BottomNav } from "./BottomNav";
import { AddTransactionSheet } from "@/components/transactions/AddTransactionSheet";
import { ThemeBackground } from "@/components/effects/ThemeBackground";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: ReactNode;
  className?: string;
  showNav?: boolean;
}

export function AppLayout({ children, className, showNav = true }: AppLayoutProps) {
  const [showAddTransaction, setShowAddTransaction] = useState(false);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden transition-colors duration-500">
      {/* Theme Background with particles and effects */}
      <ThemeBackground />
      
      {/* Content with page transition */}
      <motion.main 
        className={cn(
          "pb-24 safe-top safe-left safe-right relative z-10",
          className
        )}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.main>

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
