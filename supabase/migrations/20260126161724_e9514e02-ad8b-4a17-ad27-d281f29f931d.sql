-- Fix RLS on achievement_definitions table (public read, no write)
ALTER TABLE public.achievement_definitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view achievement definitions"
  ON public.achievement_definitions FOR SELECT
  USING (true);

-- Fix RLS on powerup_definitions table (public read, no write)
ALTER TABLE public.powerup_definitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view powerup definitions"
  ON public.powerup_definitions FOR SELECT
  USING (true);

-- Insert default achievement definitions
INSERT INTO public.achievement_definitions (code, name, description, icon, rarity, xp_reward, coin_reward, condition_type, condition_value, is_secret) VALUES
-- Transaction achievements
('first_transaction', 'First Steps', 'Log your first transaction', '👶', 'common', 25, 10, 'transactions_count', 1, false),
('transactions_10', 'Getting Started', 'Log 10 transactions', '📝', 'common', 50, 25, 'transactions_count', 10, false),
('transactions_50', 'Data Entry Pro', 'Log 50 transactions', '📊', 'uncommon', 100, 50, 'transactions_count', 50, false),
('transactions_100', 'Spreadsheet Warrior', 'Log 100 transactions', '🗂️', 'uncommon', 200, 100, 'transactions_count', 100, false),
('transactions_500', 'Accountant Mode', 'Log 500 transactions', '🧮', 'rare', 500, 250, 'transactions_count', 500, false),
('transactions_1000', 'Finance Master', 'Log 1000 transactions', '💼', 'epic', 1000, 500, 'transactions_count', 1000, false),

-- Savings achievements
('saved_100', 'Penny Pincher', 'Save 100 in currency', '🪙', 'common', 50, 25, 'savings_total', 100, false),
('saved_1000', 'Nest Egg', 'Save 1,000 in currency', '🥚', 'uncommon', 100, 50, 'savings_total', 1000, false),
('saved_5000', 'Piggy Bank Pro', 'Save 5,000 in currency', '🐷', 'rare', 250, 125, 'savings_total', 5000, false),
('saved_10000', 'Future Investor', 'Save 10,000 in currency', '📈', 'rare', 500, 250, 'savings_total', 10000, false),
('saved_50000', 'Future Millionaire', 'Save 50,000 in currency', '💎', 'epic', 1000, 500, 'savings_total', 50000, false),

-- Streak achievements
('streak_7', 'Week Warrior', 'Maintain a 7-day streak', '🔥', 'common', 100, 50, 'streak_days', 7, false),
('streak_14', 'Fortnight Fanatic', 'Maintain a 14-day streak', '🌟', 'uncommon', 200, 100, 'streak_days', 14, false),
('streak_30', 'Monthly Master', 'Maintain a 30-day streak', '📅', 'rare', 400, 200, 'streak_days', 30, false),
('streak_90', 'Quarterly Champion', 'Maintain a 90-day streak', '👑', 'epic', 800, 400, 'streak_days', 90, false),
('streak_365', 'Annual Ace', 'Maintain a 365-day streak', '🏆', 'legendary', 2000, 1000, 'streak_days', 365, false),

-- Goal achievements
('first_goal', 'Goal Setter', 'Create your first savings goal', '🎯', 'common', 25, 10, 'goals_created', 1, false),
('goal_complete', 'Achiever', 'Complete your first goal', '✅', 'common', 100, 50, 'goals_completed', 1, false),
('goals_5', 'Dream Chaser', 'Complete 5 goals', '🌈', 'uncommon', 300, 150, 'goals_completed', 5, false),
('goals_10', 'Visionary', 'Complete 10 goals', '🔮', 'rare', 500, 250, 'goals_completed', 10, false),

-- Budget achievements
('first_budget', 'Budget Beginner', 'Set your first budget', '📋', 'common', 25, 10, 'budgets_created', 1, false),
('under_budget', 'Under Budget', 'Stay under budget for a month', '💚', 'uncommon', 150, 75, 'budget_months_under', 1, false),
('frugal_master', 'Frugal Master', 'Stay under all budgets for 6 months', '🎖️', 'epic', 600, 300, 'budget_months_under', 6, false),

-- Level achievements
('level_10', 'Rising Star', 'Reach level 10', '⭐', 'common', 100, 50, 'level_reached', 10, false),
('level_25', 'Gem Hoarder', 'Reach level 25', '💎', 'uncommon', 250, 125, 'level_reached', 25, false),
('level_50', 'Savings Champion', 'Reach level 50', '🏆', 'rare', 500, 250, 'level_reached', 50, false),
('level_100', 'Financial Legend', 'Reach level 100', '🌟', 'legendary', 1500, 750, 'level_reached', 100, false),

-- Secret achievements
('night_owl', 'Night Owl', 'Log a transaction at 2am', '🦉', 'rare', 100, 50, 'time_logged', 2, true),
('early_bird', 'Early Bird', 'Log a transaction before 6am', '🐦', 'rare', 100, 50, 'time_logged', 6, true),
('big_spender', 'Big Spender', 'Log a single transaction over 10,000', '🐋', 'epic', 200, 100, 'single_transaction', 10000, true),
('comeback_kid', 'Comeback Kid', 'Recover from negative balance', '🔄', 'epic', 300, 150, 'balance_recovery', 1, true);

-- Insert default powerup definitions
INSERT INTO public.powerup_definitions (type, name, description, icon, cost, duration_hours, effect_multiplier, is_permanent) VALUES
('2x_xp', '2x XP Boost', 'Double XP on all actions for 1 hour', '⚡', 100, 1, 2.0, false),
('budget_shield', 'Budget Shield', 'One budget overspend forgiven this week', '🛡️', 150, 168, 1.0, false),
('lucky_day', 'Lucky Day', '25% chance of bonus coins on any action', '🍀', 50, 24, 1.25, false),
('coin_magnet', 'Coin Magnet', '+50% coins from all sources for 3 days', '💰', 75, 72, 1.5, false),
('time_warp', 'Time Warp', 'Backdate a missed transaction (streak save)', '⏰', 300, NULL, 1.0, false),
('crystal_ball', 'Crystal Ball', 'Reveal spending prediction for next week', '🔮', 200, NULL, 1.0, false);