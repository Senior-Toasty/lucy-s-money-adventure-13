import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { 
  Home, 
  Receipt, 
  Target, 
  PieChart, 
  Trophy, 
  Settings,
  Plus
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/transactions", icon: Receipt, label: "Transactions" },
  { path: "/goals", icon: Target, label: "Goals" },
  { path: "/analytics", icon: PieChart, label: "Analytics" },
  { path: "/rewards", icon: Trophy, label: "Rewards" },
];

interface BottomNavProps {
  onAddClick?: () => void;
}

export function BottomNav({ onAddClick }: BottomNavProps) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom">
      <div className="bg-card/95 backdrop-blur-lg border-t border-border shadow-lg">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.slice(0, 2).map((item) => (
            <NavItem
              key={item.path}
              {...item}
              isActive={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            />
          ))}

          {/* Center Add Button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onAddClick}
            className={cn(
              "relative -mt-6 flex items-center justify-center",
              "w-14 h-14 rounded-full",
              "bg-gradient-to-br from-primary to-warning",
              "shadow-lg shadow-primary/30",
              "text-primary-foreground"
            )}
          >
            <Plus className="w-7 h-7" />
            <motion.div
              className="absolute inset-0 rounded-full bg-primary/50"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.button>

          {navItems.slice(2).map((item) => (
            <NavItem
              key={item.path}
              {...item}
              isActive={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            />
          ))}
        </div>
      </div>
    </nav>
  );
}

interface NavItemProps {
  path: string;
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

function NavItem({ icon: Icon, label, isActive, onClick }: NavItemProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-colors",
        isActive 
          ? "text-primary" 
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      <motion.div
        animate={isActive ? { y: -2 } : { y: 0 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <Icon className="w-5 h-5" />
      </motion.div>
      <span className="text-2xs font-medium">{label}</span>
      {isActive && (
        <motion.div
          layoutId="nav-indicator"
          className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-primary"
        />
      )}
    </motion.button>
  );
}
