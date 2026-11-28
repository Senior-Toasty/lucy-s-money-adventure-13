-- =============================================
-- LUCY — Savings ledger v2 (prepared, not yet applied)
-- Makes goal_contributions the source of truth, adds withdrawals and
-- atomic reward functions. Apply only after the backend decision (B-01).
-- =============================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'goal_entry_type') THEN
    CREATE TYPE public.goal_entry_type AS ENUM ('contribution', 'withdrawal');
  END IF;
END $$;

ALTER TABLE public.goal_contributions
  ADD COLUMN IF NOT EXISTS entry_type public.goal_entry_type NOT NULL DEFAULT 'contribution',
  ADD COLUMN IF NOT EXISTS is_deleted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.goals
  ADD COLUMN IF NOT EXISTS completion_reward_granted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS archived_at timestamptz;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS total_xp_earned integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_coins_earned integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS goals_completed integer NOT NULL DEFAULT 0;

-- Legacy rows are contributions. Rebuild cached balances from the ledger.
UPDATE public.goals AS g
SET current_amount = COALESCE((
  SELECT SUM(c.amount)
  FROM public.goal_contributions AS c
  WHERE c.goal_id = g.id AND NOT c.is_deleted
), 0);

-- Preserve history: goals cannot be hard-deleted while entries reference them.
ALTER TABLE public.goal_contributions
  DROP CONSTRAINT IF EXISTS goal_contributions_goal_id_fkey;

ALTER TABLE public.goal_contributions
  ADD CONSTRAINT goal_contributions_goal_id_fkey
  FOREIGN KEY (goal_id) REFERENCES public.goals(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_goal_contributions_goal_active
  ON public.goal_contributions(goal_id, user_id)
  WHERE NOT is_deleted;

-- ---------------------------------------------
-- Recompute the cached balance from the ledger
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.recompute_goal_balance(p_goal_id uuid)
RETURNS public.goals
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_goal public.goals;
  v_balance numeric(15,2);
BEGIN
  SELECT * INTO v_goal
  FROM public.goals
  WHERE id = p_goal_id
    AND user_id = auth.uid()
    AND archived_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Goal not found or archived' USING ERRCODE = 'P0002';
  END IF;

  SELECT COALESCE(SUM(
    CASE WHEN entry_type = 'contribution' THEN amount ELSE -amount END
  ), 0)
  INTO v_balance
  FROM public.goal_contributions
  WHERE goal_id = p_goal_id
    AND user_id = auth.uid()
    AND NOT is_deleted;

  UPDATE public.goals
  SET current_amount = v_balance,
      status = CASE
        WHEN v_balance >= target_amount THEN 'completed'::public.goal_status
        ELSE 'active'::public.goal_status
      END,
      updated_at = now()
  WHERE id = p_goal_id
  RETURNING * INTO v_goal;

  RETURN v_goal;
END;
$$;

-- ---------------------------------------------
-- Atomic profile rewards (no stale read-modify-write)
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.award_profile_rewards(
  p_user_id uuid,
  p_xp integer,
  p_coins integer,
  p_goal_completion boolean DEFAULT false
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_xp < 0 OR p_coins < 0 THEN
    RAISE EXCEPTION 'Rewards cannot be negative';
  END IF;

  UPDATE public.profiles
  SET xp = xp + p_xp,
      total_xp_earned = total_xp_earned + p_xp,
      level = public.calculate_level(xp + p_xp),
      coins = coins + p_coins,
      total_coins_earned = total_coins_earned + p_coins,
      goals_completed = goals_completed + CASE WHEN p_goal_completion THEN 1 ELSE 0 END
  WHERE user_id = p_user_id;
END;
$$;

-- ---------------------------------------------
-- Safe coin spending (no stale balance reads)
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.spend_coins(p_amount integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Invalid coin amount' USING ERRCODE = '22023';
  END IF;

  UPDATE public.profiles
  SET coins = coins - p_amount
  WHERE user_id = auth.uid() AND coins >= p_amount;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Not enough coins' USING ERRCODE = '22023';
  END IF;
END;
$$;

-- ---------------------------------------------
-- Contribution + reward, all in one transaction
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.contribute_to_goal(
  p_goal_id uuid,
  p_amount numeric,
  p_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_goal public.goals;
  v_previous numeric(15,2);
  v_completed_now boolean;
  v_xp integer;
  v_coins integer;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0
     OR p_amount <> round(p_amount, 2)
     OR p_amount > 999999999999999.99 THEN
    RAISE EXCEPTION 'Invalid contribution amount' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_goal
  FROM public.goals
  WHERE id = p_goal_id AND user_id = auth.uid() AND archived_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Goal not found or archived' USING ERRCODE = 'P0002';
  END IF;

  v_previous := v_goal.current_amount;

  INSERT INTO public.goal_contributions (user_id, goal_id, amount, note, entry_type)
  VALUES (auth.uid(), p_goal_id, p_amount, p_note, 'contribution');

  v_goal := public.recompute_goal_balance(p_goal_id);

  v_completed_now := v_previous < v_goal.target_amount
    AND v_goal.current_amount >= v_goal.target_amount
    AND NOT v_goal.completion_reward_granted;

  IF v_completed_now THEN
    UPDATE public.goals
    SET completion_reward_granted = true
    WHERE id = p_goal_id AND user_id = auth.uid();

    v_xp := v_goal.xp_reward;
    v_coins := 100;
  ELSE
    v_xp := 15;
    v_coins := 0;
  END IF;

  PERFORM public.award_profile_rewards(auth.uid(), v_xp, v_coins, v_completed_now);

  RETURN jsonb_build_object(
    'goal', to_jsonb(v_goal),
    'completed', v_completed_now,
    'xp_earned', v_xp,
    'coins_earned', v_coins
  );
END;
$$;

-- ---------------------------------------------
-- Withdrawal validated against the ledger balance
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.withdraw_from_goal(
  p_goal_id uuid,
  p_amount numeric,
  p_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_goal public.goals;
  v_available numeric(15,2);
BEGIN
  IF p_amount IS NULL OR p_amount <= 0
     OR p_amount <> round(p_amount, 2)
     OR p_amount > 999999999999999.99 THEN
    RAISE EXCEPTION 'Invalid withdrawal amount' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_goal
  FROM public.goals
  WHERE id = p_goal_id AND user_id = auth.uid() AND archived_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Goal not found or archived' USING ERRCODE = 'P0002';
  END IF;

  SELECT COALESCE(SUM(
    CASE WHEN entry_type = 'contribution' THEN amount ELSE -amount END
  ), 0)
  INTO v_available
  FROM public.goal_contributions
  WHERE goal_id = p_goal_id
    AND user_id = auth.uid()
    AND NOT is_deleted;

  IF p_amount > v_available THEN
    RAISE EXCEPTION 'Withdrawal exceeds available savings'
      USING ERRCODE = '22023',
            DETAIL = format('Available: %s', v_available);
  END IF;

  INSERT INTO public.goal_contributions (user_id, goal_id, amount, note, entry_type)
  VALUES (auth.uid(), p_goal_id, p_amount, p_note, 'withdrawal');

  v_goal := public.recompute_goal_balance(p_goal_id);

  RETURN jsonb_build_object('goal', to_jsonb(v_goal), 'withdrawn', p_amount);
END;
$$;

-- ---------------------------------------------
-- Edit/soft-delete ledger entries, always recomputing
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.update_goal_contribution(
  p_entry_id uuid,
  p_amount numeric,
  p_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_entry public.goal_contributions;
  v_goal public.goals;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0
     OR p_amount <> round(p_amount, 2)
     OR p_amount > 999999999999999.99 THEN
    RAISE EXCEPTION 'Invalid entry amount' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_entry
  FROM public.goal_contributions
  WHERE id = p_entry_id AND user_id = auth.uid() AND NOT is_deleted
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Entry not found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.goal_contributions
  SET amount = p_amount, note = p_note, updated_at = now()
  WHERE id = p_entry_id;

  v_goal := public.recompute_goal_balance(v_entry.goal_id);
  RETURN jsonb_build_object('entry', to_jsonb(v_entry), 'goal', to_jsonb(v_goal));
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_goal_contribution(p_entry_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_entry public.goal_contributions;
  v_goal public.goals;
BEGIN
  SELECT * INTO v_entry
  FROM public.goal_contributions
  WHERE id = p_entry_id AND user_id = auth.uid() AND NOT is_deleted
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Entry not found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.goal_contributions
  SET is_deleted = true, deleted_at = now(), updated_at = now()
  WHERE id = p_entry_id;

  v_goal := public.recompute_goal_balance(v_entry.goal_id);
  RETURN jsonb_build_object('goal', to_jsonb(v_goal));
END;
$$;

-- ---------------------------------------------
-- Achievement unlock + rewards in one transaction
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.unlock_achievement(p_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_definition public.achievement_definitions;
BEGIN
  SELECT * INTO v_definition
  FROM public.achievement_definitions
  WHERE code = p_code;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('unlocked', false, 'reason', 'unknown_achievement');
  END IF;

  INSERT INTO public.user_achievements (user_id, achievement_id)
  VALUES (auth.uid(), v_definition.id)
  ON CONFLICT (user_id, achievement_id) DO NOTHING;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('unlocked', false, 'reason', 'already_unlocked');
  END IF;

  PERFORM public.award_profile_rewards(
    auth.uid(),
    v_definition.xp_reward,
    v_definition.coin_reward,
    false
  );

  RETURN jsonb_build_object('unlocked', true, 'definition', to_jsonb(v_definition));
END;
$$;

GRANT EXECUTE ON FUNCTION public.recompute_goal_balance(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.contribute_to_goal(uuid, numeric, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.withdraw_from_goal(uuid, numeric, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_goal_contribution(uuid, numeric, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_goal_contribution(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.spend_coins(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.unlock_achievement(text) TO authenticated;
