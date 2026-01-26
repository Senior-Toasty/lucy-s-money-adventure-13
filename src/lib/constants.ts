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

// === THEMES ===
export const THEMES = [
  { id: "classic-lucy", name: "Classic Lucy", icon: "🪙", cost: 0, unlocked: true },
  { id: "midnight-dark", name: "Midnight Dark", icon: "🌙", cost: 0, unlocked: true },
  { id: "sakura-spring", name: "Sakura Spring", icon: "🌸", cost: 500, unlocked: false },
  { id: "ocean-breeze", name: "Ocean Breeze", icon: "🌊", cost: 500, unlocked: false },
  { id: "sunset-vibes", name: "Sunset Vibes", icon: "🌅", cost: 750, unlocked: false },
  { id: "cyberpunk-neon", name: "Cyberpunk Neon", icon: "⚡", cost: 1000, unlocked: false },
  { id: "forest-retreat", name: "Forest Retreat", icon: "🌲", cost: 500, unlocked: false },
  { id: "space-odyssey", name: "Space Odyssey", icon: "🚀", cost: 1000, unlocked: false },
  { id: "retro-arcade", name: "Retro Arcade", icon: "🕹️", cost: 750, unlocked: false },
  { id: "golden-hour", name: "Golden Hour", icon: "✨", cost: 1500, unlocked: false },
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
} as const;

export type LucyExpression = keyof typeof LUCY_EXPRESSIONS;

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
