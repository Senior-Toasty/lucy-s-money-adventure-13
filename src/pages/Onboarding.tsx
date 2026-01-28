import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LucyMascot } from "@/components/lucy/LucyMascot";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { CURRENCIES, THEMES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ChevronRight, ChevronLeft, Sparkles, Check } from "lucide-react";
import { toast } from "sonner";

const steps = [
  { id: "welcome", title: "Welcome" },
  { id: "name", title: "Your Name" },
  { id: "currency", title: "Currency" },
  { id: "theme", title: "Theme" },
  { id: "ready", title: "Ready!" },
];

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [name, setName] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const [selectedTheme, setSelectedTheme] = useState("classic-lucy");

  const { isAuthenticated, loading: authLoading } = useAuth();
  const { profile, updateProfile, isLoading: profileLoading } = useProfile();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (profile?.onboarding_completed) {
      navigate("/");
    }
    if (profile?.display_name) {
      setName(profile.display_name);
    }
    if (profile?.currency) {
      setSelectedCurrency(profile.currency);
    }
    if (profile?.theme) {
      setSelectedTheme(profile.theme);
    }
  }, [profile, navigate]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    try {
      await updateProfile.mutateAsync({
        display_name: name,
        currency: selectedCurrency,
        theme: selectedTheme,
        onboarding_completed: true,
      });
      
      // Apply theme
      document.documentElement.className = `theme-${selectedTheme}`;
      
      toast.success("Welcome to Lucy! 🎉", {
        description: "Your financial adventure begins now!",
      });
      navigate("/");
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const canProceed = () => {
    switch (steps[currentStep].id) {
      case "name":
        return name.trim().length >= 2;
      default:
        return true;
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LucyMascot expression="thinking" size="lg" animate />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col p-6 bg-gradient-to-br from-background via-background to-primary/5">
      {/* Progress indicator */}
      <div className="flex gap-2 mb-8">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={cn(
              "h-1 flex-1 rounded-full transition-all duration-300",
              index <= currentStep ? "bg-primary" : "bg-muted"
            )}
          />
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-md text-center"
          >
            {/* Step: Welcome */}
            {steps[currentStep].id === "welcome" && (
              <div className="space-y-8">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                >
                  <LucyMascot expression="excited" size="xl" className="mx-auto" />
                </motion.div>
                <div className="space-y-4">
                  <h1 className="text-3xl font-display font-bold">
                    Hi, I'm Lucy! 👋
                  </h1>
                  <p className="text-muted-foreground">
                    I'm your personal finance companion. Together, we'll turn money management into an exciting adventure!
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  {["💰 Track spending", "🎯 Reach goals", "🏆 Earn rewards", "📊 Stay organized"].map((feature, i) => (
                    <motion.div
                      key={feature}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      className="bg-muted px-3 py-1.5 rounded-full text-sm"
                    >
                      {feature}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Step: Name */}
            {steps[currentStep].id === "name" && (
              <div className="space-y-8">
                <LucyMascot 
                  expression="happy" 
                  size="lg" 
                  className="mx-auto"
                  message="What should I call you?"
                />
                <div className="space-y-4">
                  <h2 className="text-2xl font-display font-bold">
                    What's your name?
                  </h2>
                  <Input
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="text-center text-lg h-14"
                    autoFocus
                  />
                </div>
              </div>
            )}

            {/* Step: Currency */}
            {steps[currentStep].id === "currency" && (
              <div className="space-y-6">
                <LucyMascot 
                  expression="thinking" 
                  size="lg" 
                  className="mx-auto"
                />
                <div className="space-y-2">
                  <h2 className="text-2xl font-display font-bold">
                    Choose your currency
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    This will be used throughout the app
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-1">
                  {CURRENCIES.map((currency) => (
                    <button
                      key={currency.code}
                      onClick={() => setSelectedCurrency(currency.code)}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all text-left",
                        selectedCurrency === currency.code
                          ? "border-primary bg-primary/10 shadow-md"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <span className="text-2xl font-bold">{currency.symbol}</span>
                      <p className="text-sm font-medium mt-1">{currency.code}</p>
                      <p className="text-2xs text-muted-foreground">{currency.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step: Theme */}
            {steps[currentStep].id === "theme" && (
              <div className="space-y-6">
                <LucyMascot 
                  expression="excited" 
                  size="lg" 
                  className="mx-auto"
                />
                <div className="space-y-2">
                  <h2 className="text-2xl font-display font-bold">
                    Pick a theme
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    You can unlock more themes later!
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                  {THEMES.filter(t => t.category === "Core").map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => setSelectedTheme(theme.id)}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all",
                        selectedTheme === theme.id
                          ? "border-primary bg-primary/10 shadow-md"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <span className="text-3xl">{theme.icon}</span>
                      <p className="text-sm font-medium mt-2">{theme.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step: Ready */}
            {steps[currentStep].id === "ready" && (
              <div className="space-y-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                >
                  <LucyMascot expression="celebrating" size="xl" className="mx-auto" />
                </motion.div>
                <div className="space-y-4">
                  <h1 className="text-3xl font-display font-bold">
                    You're all set, {name}! 🎉
                  </h1>
                  <p className="text-muted-foreground">
                    Time to start your financial adventure. Let's make every penny count!
                  </p>
                </div>
                <div className="bg-muted rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
                      <Check className="w-4 h-4 text-success" />
                    </div>
                    <span className="text-sm">+100 Coins starting bonus</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
                      <Check className="w-4 h-4 text-success" />
                    </div>
                    <span className="text-sm">"New Friend" achievement unlocked</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
                      <Check className="w-4 h-4 text-success" />
                    </div>
                    <span className="text-sm">Level 1: Coin Collector</span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation buttons */}
      <div className="flex gap-4 mt-8">
        {currentStep > 0 && (
          <Button
            variant="outline"
            onClick={handleBack}
            className="flex-1 h-14 rounded-xl"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Back
          </Button>
        )}
        
        {currentStep < steps.length - 1 ? (
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className={cn(
              "flex-1 h-14 rounded-xl bg-gradient-to-r from-primary to-warning text-primary-foreground",
              currentStep === 0 && "col-span-2"
            )}
          >
            {currentStep === 0 ? "Let's Get Started!" : "Continue"}
            <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        ) : (
          <Button
            onClick={handleComplete}
            disabled={updateProfile.isPending}
            className="flex-1 h-14 rounded-xl bg-gradient-to-r from-primary to-warning text-primary-foreground"
          >
            {updateProfile.isPending ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-6 h-6 border-2 border-primary-foreground border-t-transparent rounded-full"
              />
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Start My Adventure!
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
