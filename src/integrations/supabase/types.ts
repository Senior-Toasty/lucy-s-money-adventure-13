export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      achievement_definitions: {
        Row: {
          code: string
          coin_reward: number | null
          condition_type: string
          condition_value: number
          created_at: string
          description: string
          icon: string
          id: string
          is_secret: boolean | null
          name: string
          rarity: Database["public"]["Enums"]["achievement_rarity"] | null
          xp_reward: number | null
        }
        Insert: {
          code: string
          coin_reward?: number | null
          condition_type: string
          condition_value: number
          created_at?: string
          description: string
          icon: string
          id?: string
          is_secret?: boolean | null
          name: string
          rarity?: Database["public"]["Enums"]["achievement_rarity"] | null
          xp_reward?: number | null
        }
        Update: {
          code?: string
          coin_reward?: number | null
          condition_type?: string
          condition_value?: number
          created_at?: string
          description?: string
          icon?: string
          id?: string
          is_secret?: boolean | null
          name?: string
          rarity?: Database["public"]["Enums"]["achievement_rarity"] | null
          xp_reward?: number | null
        }
        Relationships: []
      }
      budgets: {
        Row: {
          alert_threshold: number | null
          amount: number
          category_id: string | null
          created_at: string
          id: string
          name: string
          period: string
          rollover_amount: number | null
          rollover_enabled: boolean | null
          start_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          alert_threshold?: number | null
          amount: number
          category_id?: string | null
          created_at?: string
          id?: string
          name: string
          period?: string
          rollover_amount?: number | null
          rollover_enabled?: boolean | null
          start_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          alert_threshold?: number | null
          amount?: number
          category_id?: string | null
          created_at?: string
          id?: string
          name?: string
          period?: string
          rollover_amount?: number | null
          rollover_enabled?: boolean | null
          start_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budgets_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          color: string | null
          created_at: string
          icon: string | null
          id: string
          is_system: boolean | null
          name: string
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_system?: boolean | null
          name: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_system?: boolean | null
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_rewards: {
        Row: {
          bonus_reward: string | null
          claim_date: string
          coins_earned: number
          created_at: string
          id: string
          streak_day: number
          user_id: string
          xp_earned: number
        }
        Insert: {
          bonus_reward?: string | null
          claim_date?: string
          coins_earned: number
          created_at?: string
          id?: string
          streak_day: number
          user_id: string
          xp_earned: number
        }
        Update: {
          bonus_reward?: string | null
          claim_date?: string
          coins_earned?: number
          created_at?: string
          id?: string
          streak_day?: number
          user_id?: string
          xp_earned?: number
        }
        Relationships: []
      }
      goal_contributions: {
        Row: {
          amount: number
          created_at: string
          deleted_at: string | null
          entry_type: Database["public"]["Enums"]["goal_entry_type"]
          goal_id: string
          id: string
          is_deleted: boolean
          note: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          deleted_at?: string | null
          entry_type?: Database["public"]["Enums"]["goal_entry_type"]
          goal_id: string
          id?: string
          is_deleted?: boolean
          note?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          deleted_at?: string | null
          entry_type?: Database["public"]["Enums"]["goal_entry_type"]
          goal_id?: string
          id?: string
          is_deleted?: boolean
          note?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_contributions_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          archived_at: string | null
          color: string | null
          completion_reward_granted: boolean
          created_at: string
          current_amount: number
          deadline: string | null
          description: string | null
          icon: string | null
          id: string
          name: string
          status: Database["public"]["Enums"]["goal_status"] | null
          target_amount: number
          updated_at: string
          user_id: string
          xp_reward: number | null
        }
        Insert: {
          archived_at?: string | null
          color?: string | null
          completion_reward_granted?: boolean
          created_at?: string
          current_amount?: number
          deadline?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          status?: Database["public"]["Enums"]["goal_status"] | null
          target_amount: number
          updated_at?: string
          user_id: string
          xp_reward?: number | null
        }
        Update: {
          archived_at?: string | null
          color?: string | null
          completion_reward_granted?: boolean
          created_at?: string
          current_amount?: number
          deadline?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          status?: Database["public"]["Enums"]["goal_status"] | null
          target_amount?: number
          updated_at?: string
          user_id?: string
          xp_reward?: number | null
        }
        Relationships: []
      }
      powerup_definitions: {
        Row: {
          cost: number
          created_at: string
          description: string
          duration_hours: number | null
          effect_multiplier: number | null
          icon: string
          id: string
          is_permanent: boolean | null
          name: string
          type: Database["public"]["Enums"]["powerup_type"]
        }
        Insert: {
          cost: number
          created_at?: string
          description: string
          duration_hours?: number | null
          effect_multiplier?: number | null
          icon: string
          id?: string
          is_permanent?: boolean | null
          name: string
          type: Database["public"]["Enums"]["powerup_type"]
        }
        Update: {
          cost?: number
          created_at?: string
          description?: string
          duration_hours?: number | null
          effect_multiplier?: number | null
          icon?: string
          id?: string
          is_permanent?: boolean | null
          name?: string
          type?: Database["public"]["Enums"]["powerup_type"]
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          coins: number
          created_at: string
          currency: string | null
          current_streak: number
          display_name: string | null
          goals_completed: number
          id: string
          last_active_date: string | null
          level: number
          longest_streak: number
          onboarding_completed: boolean | null
          streak_freeze_available: boolean | null
          theme: string | null
          timezone: string | null
          total_coins_earned: number
          total_xp_earned: number
          updated_at: string
          user_id: string
          xp: number
        }
        Insert: {
          avatar_url?: string | null
          coins?: number
          created_at?: string
          currency?: string | null
          current_streak?: number
          display_name?: string | null
          goals_completed?: number
          id?: string
          last_active_date?: string | null
          level?: number
          longest_streak?: number
          onboarding_completed?: boolean | null
          streak_freeze_available?: boolean | null
          theme?: string | null
          timezone?: string | null
          total_coins_earned?: number
          total_xp_earned?: number
          updated_at?: string
          user_id: string
          xp?: number
        }
        Update: {
          avatar_url?: string | null
          coins?: number
          created_at?: string
          currency?: string | null
          current_streak?: number
          display_name?: string | null
          goals_completed?: number
          id?: string
          last_active_date?: string | null
          level?: number
          longest_streak?: number
          onboarding_completed?: boolean | null
          streak_freeze_available?: boolean | null
          theme?: string | null
          timezone?: string | null
          total_coins_earned?: number
          total_xp_earned?: number
          updated_at?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          category_id: string | null
          created_at: string
          description: string | null
          id: string
          is_recurring: boolean | null
          notes: string | null
          receipt_url: string | null
          recurring_frequency: string | null
          tags: string[] | null
          transaction_date: string
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
          user_id: string
          xp_earned: number | null
        }
        Insert: {
          amount: number
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_recurring?: boolean | null
          notes?: string | null
          receipt_url?: string | null
          recurring_frequency?: string | null
          tags?: string[] | null
          transaction_date?: string
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          user_id: string
          xp_earned?: number | null
        }
        Update: {
          amount?: number
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_recurring?: boolean | null
          notes?: string | null
          receipt_url?: string | null
          recurring_frequency?: string | null
          tags?: string[] | null
          transaction_date?: string
          type?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          user_id?: string
          xp_earned?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          id: string
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_id: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievement_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_powerups: {
        Row: {
          active_until: string | null
          id: string
          is_active: boolean | null
          powerup_id: string
          purchased_at: string
          quantity: number | null
          user_id: string
        }
        Insert: {
          active_until?: string | null
          id?: string
          is_active?: boolean | null
          powerup_id: string
          purchased_at?: string
          quantity?: number | null
          user_id: string
        }
        Update: {
          active_until?: string | null
          id?: string
          is_active?: boolean | null
          powerup_id?: string
          purchased_at?: string
          quantity?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_powerups_powerup_id_fkey"
            columns: ["powerup_id"]
            isOneToOne: false
            referencedRelation: "powerup_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_themes: {
        Row: {
          id: string
          theme_id: string
          unlocked_at: string
          user_id: string
        }
        Insert: {
          id?: string
          theme_id: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          id?: string
          theme_id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weekly_challenges: {
        Row: {
          challenge_id: string
          created_at: string
          current_progress: number
          end_date: string
          id: string
          is_completed: boolean
          reward_claimed: boolean
          start_date: string
          target: number
          user_id: string
        }
        Insert: {
          challenge_id: string
          created_at?: string
          current_progress?: number
          end_date: string
          id?: string
          is_completed?: boolean
          reward_claimed?: boolean
          start_date?: string
          target: number
          user_id: string
        }
        Update: {
          challenge_id?: string
          created_at?: string
          current_progress?: number
          end_date?: string
          id?: string
          is_completed?: boolean
          reward_claimed?: boolean
          start_date?: string
          target?: number
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      award_profile_rewards: {
        Args: {
          p_user_id: string
          p_xp: number
          p_coins: number
          p_goal_completion?: boolean
        }
        Returns: undefined
      }
      calculate_level: { Args: { xp_amount: number }; Returns: number }
      contribute_to_goal: {
        Args: { p_goal_id: string; p_amount: number; p_note?: string | null }
        Returns: Json
      }
      delete_goal_contribution: {
        Args: { p_entry_id: string }
        Returns: Json
      }
      get_level_title: { Args: { level_num: number }; Returns: string }
      recompute_goal_balance: {
        Args: { p_goal_id: string }
        Returns: Json
      }
      spend_coins: { Args: { p_amount: number }; Returns: undefined }
      unlock_achievement: { Args: { p_code: string }; Returns: Json }
      update_goal_contribution: {
        Args: { p_entry_id: string; p_amount: number; p_note?: string | null }
        Returns: Json
      }
      withdraw_from_goal: {
        Args: { p_goal_id: string; p_amount: number; p_note?: string | null }
        Returns: Json
      }
    }
    Enums: {
      achievement_rarity: "common" | "uncommon" | "rare" | "epic" | "legendary"
      goal_entry_type: "contribution" | "withdrawal"
      goal_status: "active" | "completed" | "cancelled"
      powerup_type:
        | "2x_xp"
        | "budget_shield"
        | "lucky_day"
        | "coin_magnet"
        | "time_warp"
        | "crystal_ball"
      transaction_type: "income" | "expense"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      achievement_rarity: ["common", "uncommon", "rare", "epic", "legendary"],
      goal_status: ["active", "completed", "cancelled"],
      powerup_type: [
        "2x_xp",
        "budget_shield",
        "lucky_day",
        "coin_magnet",
        "time_warp",
        "crystal_ball",
      ],
      transaction_type: ["income", "expense"],
    },
  },
} as const
