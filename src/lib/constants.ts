// 🪙 LUCY - Constants and Configuration

// === LEVEL SYSTEM ===
export const LEVEL_THRESHOLDS = [
  { level: 1, minXp: 0, maxXp: 499, title: "Coin Collector" },
  { level: 2, minXp: 500, maxXp: 999, title: "Coin Collector" },
  { level: 3, minXp: 1000, maxXp: 1499, title: "Coin Collector" },
  { level: 4, minXp: 1500, maxXp: 1999, title: "Coin Collector" },
  { level: 5, minXp: 2000, maxXp: 2499, title: "Coin Collector" },
  { level: 6, minXp: 2500, maxXp: 2999, title: "Coin Collector" },
  { level: 7, minXp: 3000, maxXp: 3499, title: "Coin Collector" },
  { level: 8, minXp: 3500, maxXp: 3999, title: "Coin Collector" },
  { level: 9, minXp: 4000, maxXp: 4499, title: "Coin Collector" },
  { level: 10, minXp: 4500, maxXp: 4999, title: "Coin Collector" },
] as const;

export const getLevelInfo = (xp: number) => {
  if (xp < 5000) {
    const level = Math.floor(xp / 500) + 1;
    const currentLevelXp = xp % 500;
    const xpForNextLevel = 500;
    return { level, title: "Coin Collector", currentLevelXp, xpForNextLevel, progress: (currentLevelXp / xpForNextLevel) * 100 };
  } else if (xp < 20000) {
    const level = 10 + Math.floor((xp - 5000) / 1000);
    const currentLevelXp = (xp - 5000) % 1000;
    const xpForNextLevel = 1000;
    return { level, title: "Gem Hoarder", currentLevelXp, xpForNextLevel, progress: (currentLevelXp / xpForNextLevel) * 100 };
  } else if (xp < 75000) {
    const level = 25 + Math.floor((xp - 20000) / 2200);
    const currentLevelXp = (xp - 20000) % 2200;
    const xpForNextLevel = 2200;
    return { level, title: "Savings Champion", currentLevelXp, xpForNextLevel, progress: (currentLevelXp / xpForNextLevel) * 100 };
  } else if (xp < 250000) {
    const level = 50 + Math.floor((xp - 75000) / 3500);
    const currentLevelXp = (xp - 75000) % 3500;
    const xpForNextLevel = 3500;
    return { level, title: "Wealth Wizard", currentLevelXp, xpForNextLevel, progress: (currentLevelXp / xpForNextLevel) * 100 };
  } else {
    const level = 100 + Math.floor((xp - 250000) / 10000);
    const currentLevelXp = (xp - 250000) % 10000;
    const xpForNextLevel = 10000;
    return { level, title: "Financial Legend", currentLevelXp, xpForNextLevel, progress: (currentLevelXp / xpForNextLevel) * 100 };
  }
};

// === XP REWARDS ===
export const XP_REWARDS = {
  TRANSACTION_LOGGED: 10,
  UNDER_BUDGET: 50,
  DAILY_LOGIN: 25,
  STREAK_DAY: 10,
  GOAL_CONTRIBUTION: 15,
  GOAL_COMPLETED: 500,
  BUDGET_CREATED: 25,
  FIRST_TRANSACTION: 50,
  CHALLENGE_COMPLETED: 200,
} as const;

// === STREAK REWARDS ===
export const STREAK_REWARDS = {
  1: { coins: 10, xp: 25 },
  2: { coins: 15, xp: 30 },
  3: { coins: 20, xp: 35 },
  4: { coins: 25, xp: 40 },
  5: { coins: 30, xp: 45 },
  6: { coins: 50, xp: 50 },
  7: { coins: 100, xp: 100, bonus: "Mystery Box" },
  14: { coins: 250, xp: 200, bonus: "Rare Power-up" },
  30: { coins: 1000, xp: 500, bonus: "Legendary Theme" },
  100: { coins: 5000, xp: 2000, bonus: "Centurion Badge" },
} as const;

export const getStreakReward = (streak: number) => {
  const milestones = [100, 30, 14, 7, 6, 5, 4, 3, 2, 1];
  for (const milestone of milestones) {
    if (streak >= milestone && STREAK_REWARDS[milestone as keyof typeof STREAK_REWARDS]) {
      return STREAK_REWARDS[milestone as keyof typeof STREAK_REWARDS];
    }
  }
  return { coins: Math.min(streak * 10, 100), xp: 25 + streak * 5 };
};

// === CATEGORIES ===
export const DEFAULT_CATEGORIES = [
  { name: "Food & Dining", icon: "🍔", color: "#f97316" },
  { name: "Transportation", icon: "🚗", color: "#3b82f6" },
  { name: "Shopping", icon: "🛍️", color: "#ec4899" },
  { name: "Entertainment", icon: "🎬", color: "#8b5cf6" },
  { name: "Bills & Utilities", icon: "💡", color: "#eab308" },
  { name: "Healthcare", icon: "🏥", color: "#ef4444" },
  { name: "Education", icon: "📚", color: "#06b6d4" },
  { name: "Groceries", icon: "🛒", color: "#22c55e" },
  { name: "Salary", icon: "💰", color: "#10b981" },
  { name: "Freelance", icon: "💻", color: "#6366f1" },
  { name: "Investment", icon: "📈", color: "#14b8a6" },
  { name: "Gift", icon: "🎁", color: "#f43f5e" },
  { name: "Other", icon: "📦", color: "#6b7280" },
] as const;

// === THEMES (20+) ===
export const THEMES = [
  // Free themes
  { id: "classic-lucy", name: "Classic Lucy", icon: "🪙", cost: 0, unlocked: true, description: "The original warm and golden theme" },
  { id: "midnight-dark", name: "Midnight Dark", icon: "🌙", cost: 0, unlocked: true, description: "Easy on the eyes, dark mode" },
  
  // Standard themes (500 coins)
  { id: "sakura-spring", name: "Sakura Spring", icon: "🌸", cost: 500, unlocked: false, description: "Cherry blossom pink vibes" },
  { id: "ocean-breeze", name: "Ocean Breeze", icon: "🌊", cost: 500, unlocked: false, description: "Cool ocean blues" },
  { id: "forest-retreat", name: "Forest Retreat", icon: "🌲", cost: 500, unlocked: false, description: "Peaceful forest greens" },
  { id: "lavender-dreams", name: "Lavender Dreams", icon: "💜", cost: 500, unlocked: false, description: "Soft purple serenity" },
  { id: "mint-fresh", name: "Mint Fresh", icon: "🍃", cost: 500, unlocked: false, description: "Clean mint green" },
  
  // Premium themes (750 coins)
  { id: "sunset-vibes", name: "Sunset Vibes", icon: "🌅", cost: 750, unlocked: false, description: "Warm sunset gradients" },
  { id: "retro-arcade", name: "Retro Arcade", icon: "🕹️", cost: 750, unlocked: false, description: "80s arcade nostalgia" },
  { id: "candy-pop", name: "Candy Pop", icon: "🍬", cost: 750, unlocked: false, description: "Sweet pastel colors" },
  { id: "coffee-shop", name: "Coffee Shop", icon: "☕", cost: 750, unlocked: false, description: "Cozy brown tones" },
  
  // Legendary themes (1000+ coins)
  { id: "cyberpunk-neon", name: "Cyberpunk Neon", icon: "⚡", cost: 1000, unlocked: false, description: "Futuristic neon glow" },
  { id: "space-odyssey", name: "Space Odyssey", icon: "🚀", cost: 1000, unlocked: false, description: "Deep space purple" },
  { id: "aurora-borealis", name: "Aurora Borealis", icon: "✨", cost: 1000, unlocked: false, description: "Northern lights magic" },
  { id: "royal-gold", name: "Royal Gold", icon: "👑", cost: 1000, unlocked: false, description: "Luxurious gold accents" },
  { id: "golden-hour", name: "Golden Hour", icon: "🌤️", cost: 1500, unlocked: false, description: "Warm golden light" },
  
  // Seasonal themes (special)
  { id: "winter-wonderland", name: "Winter Wonderland", icon: "❄️", cost: 1500, unlocked: false, description: "Frosty winter blues" },
  { id: "autumn-harvest", name: "Autumn Harvest", icon: "🍂", cost: 1500, unlocked: false, description: "Warm fall colors" },
  { id: "tropical-paradise", name: "Tropical Paradise", icon: "🌴", cost: 1500, unlocked: false, description: "Vibrant tropical vibes" },
  { id: "cherry-blossom-night", name: "Cherry Blossom Night", icon: "🌃", cost: 2000, unlocked: false, description: "Dark sakura aesthetic" },
  { id: "galaxy-dream", name: "Galaxy Dream", icon: "🌌", cost: 2000, unlocked: false, description: "Cosmic galaxy colors" },
] as const;

// === CURRENCIES ===
export const CURRENCIES = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "ZAR", symbol: "R", name: "South African Rand" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "CHF", symbol: "CHF", name: "Swiss Franc" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan" },
  { code: "BRL", symbol: "R$", name: "Brazilian Real" },
  { code: "MXN", symbol: "$", name: "Mexican Peso" },
  { code: "KRW", symbol: "₩", name: "South Korean Won" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar" },
] as const;

// === LUCY EXPRESSIONS ===
export const LUCY_EXPRESSIONS = {
  happy: "😊",
  excited: "🤩",
  thinking: "🤔",
  celebrating: "🎉",
  concerned: "😟",
  sleepy: "😴",
  surprised: "😮",
  proud: "😌",
  winking: "😉",
  neutral: "🙂",
  determined: "💪",
  money: "🤑",
  love: "😍",
  cool: "😎",
  sad: "😢",
} as const;

export type LucyExpression = keyof typeof LUCY_EXPRESSIONS;

// === LUCY OUTFIT COLORS (Theme-reactive) ===
export const LUCY_OUTFITS = {
  "classic-lucy": { hoodie: "#f59e0b", accent: "#8b5cf6" },
  "midnight-dark": { hoodie: "#14b8a6", accent: "#a855f7" },
  "sakura-spring": { hoodie: "#ec4899", accent: "#f472b6" },
  "ocean-breeze": { hoodie: "#0ea5e9", accent: "#06b6d4" },
  "forest-retreat": { hoodie: "#22c55e", accent: "#16a34a" },
  "cyberpunk-neon": { hoodie: "#ec4899", accent: "#06b6d4" },
  "space-odyssey": { hoodie: "#8b5cf6", accent: "#3b82f6" },
  "sunset-vibes": { hoodie: "#f97316", accent: "#ec4899" },
  "retro-arcade": { hoodie: "#ef4444", accent: "#3b82f6" },
  "golden-hour": { hoodie: "#f59e0b", accent: "#b45309" },
} as const;

// === LUCY MESSAGES ===
export const LUCY_MESSAGES = {
  welcome: [
    "Hey there! I'm Lucy, your finance buddy! 🪙",
    "Welcome back! Ready to level up your finances? ✨",
    "Great to see you! Let's make some money moves! 💰",
  ],
  streak: [
    "Your streak is on fire! 🔥 Keep it going!",
    "Wow, {streak} days in a row! You're unstoppable! 🌟",
    "That's a solid streak! I'm impressed! 💪",
  ],
  underBudget: [
    "You're under budget! That's amazing! 🎉",
    "Look at you being all responsible! 💚",
    "Budget master mode: ACTIVATED! 🛡️",
  ],
  overBudget: [
    "Uh oh, we're a bit over budget... 😅",
    "Let's slow down a bit, yeah? 🛑",
    "Time to tighten those purse strings! 👛",
  ],
  goalProgress: [
    "You're getting closer to your goal! 🎯",
    "Keep saving, you've got this! 💪",
    "Every bit counts! 🌟",
  ],
  goalComplete: [
    "GOAL ACHIEVED! 🏆 You're amazing!",
    "You did it! Time to celebrate! 🎊",
    "Dream accomplished! What's next? 🚀",
  ],
  levelUp: [
    "LEVEL UP! 🆙 You're now level {level}!",
    "Congrats on reaching level {level}! 🎉",
    "New level unlocked: {level}! Keep going! ⬆️",
  ],
  achievement: [
    "Achievement unlocked! 🏅 {name}",
    "New badge earned: {name}! 🎖️",
    "You just unlocked {name}! Amazing! 🌟",
  ],
  budgetAlert: [
    "Heads up! You're getting close to your {budget} budget! 📊",
    "Budget warning: {budget} is at {percentage}%! 🚨",
    "Time to slow down on {budget}! You're almost there! ⚠️",
  ],
  challengeComplete: [
    "Challenge completed! You're a champion! 🏆",
    "You did it! Challenge crushed! 💪",
    "Weekly challenge done! Collect your rewards! 🎁",
  ],
  morning: [
    "Good morning! Ready to conquer the day? ☀️",
    "Rise and shine, money master! 🌅",
    "A new day, new opportunities to save! 💰",
  ],
  evening: [
    "How was your day? Let's review your spending! 🌙",
    "Evening check-in! Time to track those transactions! ✨",
    "Winding down? Perfect time to update your finances! 🌃",
  ],
} as const;

export const getRandomMessage = (category: keyof typeof LUCY_MESSAGES, replacements?: Record<string, string | number>): string => {
  const messages = LUCY_MESSAGES[category];
  let message: string = messages[Math.floor(Math.random() * messages.length)];
  
  if (replacements) {
    Object.entries(replacements).forEach(([key, value]) => {
      message = message.replace(`{${key}}`, String(value));
    });
  }
  
  return message;
};

// === WEEKLY CHALLENGES ===
export const CHALLENGE_DEFINITIONS = [
  { 
    id: "no_spend_weekend",
    name: "No-Spend Weekend",
    description: "Don't log any expenses this weekend",
    icon: "🚫",
    xpReward: 200,
    coinReward: 100,
    type: "no_expense",
    duration: 2, // days
  },
  { 
    id: "coffee_cutback",
    name: "Coffee Cutback",
    description: "Limit food expenses to under $50 this week",
    icon: "☕",
    xpReward: 150,
    coinReward: 75,
    type: "category_limit",
    categoryName: "Food & Dining",
    limit: 50,
    duration: 7,
  },
  { 
    id: "savings_sprint",
    name: "Savings Sprint",
    description: "Log at least $100 in income this week",
    icon: "💨",
    xpReward: 250,
    coinReward: 125,
    type: "income_goal",
    target: 100,
    duration: 7,
  },
  { 
    id: "transaction_tracker",
    name: "Transaction Tracker",
    description: "Log 10 transactions this week",
    icon: "📝",
    xpReward: 100,
    coinReward: 50,
    type: "transaction_count",
    target: 10,
    duration: 7,
  },
  { 
    id: "budget_boss",
    name: "Budget Boss",
    description: "Stay under all budgets for the week",
    icon: "📊",
    xpReward: 300,
    coinReward: 150,
    type: "under_all_budgets",
    duration: 7,
  },
  { 
    id: "goal_getter",
    name: "Goal Getter",
    description: "Add $50 to any savings goal",
    icon: "🎯",
    xpReward: 175,
    coinReward: 80,
    type: "goal_contribution",
    target: 50,
    duration: 7,
  },
  { 
    id: "streak_keeper",
    name: "Streak Keeper",
    description: "Maintain a 5-day login streak",
    icon: "🔥",
    xpReward: 200,
    coinReward: 100,
    type: "streak",
    target: 5,
    duration: 7,
  },
  { 
    id: "early_bird",
    name: "Early Bird",
    description: "Log a transaction before 9 AM",
    icon: "🌅",
    xpReward: 75,
    coinReward: 40,
    type: "early_transaction",
    beforeHour: 9,
    duration: 7,
  },
] as const;

// === NOTIFICATION TYPES ===
export const NOTIFICATION_TYPES = {
  STREAK_REMINDER: "streak_reminder",
  BUDGET_ALERT: "budget_alert",
  GOAL_PROGRESS: "goal_progress",
  ACHIEVEMENT_UNLOCKED: "achievement_unlocked",
  CHALLENGE_AVAILABLE: "challenge_available",
  DAILY_REWARD: "daily_reward",
} as const;
