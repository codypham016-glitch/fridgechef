export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      ai_requests: {
        Row: {
          created_at: string;
          feature: Database['public']['Enums']['ai_feature'];
          finished_at: string | null;
          id: string;
          input_tokens: number | null;
          model: string;
          output_tokens: number | null;
          status: Database['public']['Enums']['ai_request_status'];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          feature: Database['public']['Enums']['ai_feature'];
          finished_at?: string | null;
          id?: string;
          input_tokens?: number | null;
          model: string;
          output_tokens?: number | null;
          status?: Database['public']['Enums']['ai_request_status'];
          user_id: string;
        };
        Update: {
          created_at?: string;
          feature?: Database['public']['Enums']['ai_feature'];
          finished_at?: string | null;
          id?: string;
          input_tokens?: number | null;
          model?: string;
          output_tokens?: number | null;
          status?: Database['public']['Enums']['ai_request_status'];
          user_id?: string;
        };
        Relationships: [];
      };
      app_errors: {
        Row: {
          app_version: string;
          created_at: string;
          id: number;
          message: string;
          platform: string;
          screen: string | null;
          stack: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          app_version: string;
          created_at?: string;
          id?: never;
          message: string;
          platform: string;
          screen?: string | null;
          stack?: string | null;
          user_id: string;
        };
        Update: {
          app_version?: string;
          created_at?: string;
          id?: never;
          message?: string;
          platform?: string;
          screen?: string | null;
          stack?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      content_reports: {
        Row: {
          content: string;
          created_at: string;
          id: string;
          reason: Database['public']['Enums']['report_reason'];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          created_at?: string;
          id: string;
          reason: Database['public']['Enums']['report_reason'];
          user_id: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          id?: string;
          reason?: Database['public']['Enums']['report_reason'];
          user_id?: string;
        };
        Relationships: [];
      };
      body_log: {
        Row: {
          day: string;
          user_id: string;
          waist_cm: number | null;
          water_ml: number;
          weight_kg: number | null;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          user_id?: string;
          waist_cm?: number | null;
          water_ml?: number;
          weight_kg?: number | null;
        };
        Update: {
          day?: string;
          user_id?: string;
          waist_cm?: number | null;
          water_ml?: number;
          weight_kg?: number | null;
        };
        Relationships: [];
      };
      cooking_history: {
        Row: {
          cooked_at: string;
          feedback: Database['public']['Enums']['cooking_feedback'] | null;
          id: string;
          recipe_id: string | null;
          recipe_title: string;
          servings: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          cooked_at?: string;
          feedback?: Database['public']['Enums']['cooking_feedback'] | null;
          id?: string;
          recipe_id?: string | null;
          recipe_title: string;
          servings: number;
          user_id?: string;
        };
        Update: {
          cooked_at?: string;
          feedback?: Database['public']['Enums']['cooking_feedback'] | null;
          id?: string;
          recipe_id?: string | null;
          recipe_title?: string;
          servings?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'cooking_history_recipe_id_user_id_fkey';
            columns: ['recipe_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'recipes';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      exercise_log: {
        Row: {
          calories: number | null;
          created_at: string;
          done_on: string;
          id: string;
          minutes: number;
          title: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          calories?: number | null;
          created_at?: string;
          done_on: string;
          id?: string;
          minutes: number;
          title: string;
          user_id?: string;
        };
        Update: {
          calories?: number | null;
          created_at?: string;
          done_on?: string;
          id?: string;
          minutes?: number;
          title?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      food_log: {
        Row: {
          calories: number | null;
          carbs: number | null;
          created_at: string;
          eaten_on: string;
          fat: number | null;
          id: string;
          is_estimate: boolean;
          is_partial: boolean;
          meal: string;
          portion: string | null;
          protein: number | null;
          source: string;
          title: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          calories?: number | null;
          carbs?: number | null;
          created_at?: string;
          eaten_on: string;
          fat?: number | null;
          id?: string;
          is_estimate?: boolean;
          is_partial?: boolean;
          meal: string;
          portion?: string | null;
          protein?: number | null;
          source: string;
          title: string;
          user_id?: string;
        };
        Update: {
          calories?: number | null;
          carbs?: number | null;
          created_at?: string;
          eaten_on?: string;
          fat?: number | null;
          id?: string;
          is_estimate?: boolean;
          is_partial?: boolean;
          meal?: string;
          portion?: string | null;
          protein?: number | null;
          source?: string;
          title?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      food_waste_logs: {
        Row: {
          estimated_value: number | null;
          id: string;
          ingredient_id: string | null;
          ingredient_name: string;
          logged_at: string;
          quantity: number | null;
          reason: Database['public']['Enums']['waste_reason'];
          unit: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          estimated_value?: number | null;
          id?: string;
          ingredient_id?: string | null;
          ingredient_name: string;
          logged_at?: string;
          quantity?: number | null;
          reason: Database['public']['Enums']['waste_reason'];
          unit?: string | null;
          user_id?: string;
        };
        Update: {
          estimated_value?: number | null;
          id?: string;
          ingredient_id?: string | null;
          ingredient_name?: string;
          logged_at?: string;
          quantity?: number | null;
          reason?: Database['public']['Enums']['waste_reason'];
          unit?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      game_gifts: {
        Row: {
          deeds: number | null;
          id: string;
          kind: string;
          position: number;
          season: string;
          starts_on: string;
        };
        ComputedFields: never;
        Insert: {
          deeds?: number | null;
          id: string;
          kind: string;
          position: number;
          season: string;
          starts_on: string;
        };
        Update: {
          deeds?: number | null;
          id?: string;
          kind?: string;
          position?: number;
          season?: string;
          starts_on?: string;
        };
        Relationships: [];
      };
      game_items: {
        Row: {
          gift_id: string;
          got_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          gift_id: string;
          got_at?: string;
          user_id: string;
        };
        Update: {
          gift_id?: string;
          got_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'game_items_gift_id_fkey';
            columns: ['gift_id'];
            isOneToOne: false;
            referencedRelation: 'game_gifts';
            referencedColumns: ['id'];
          },
        ];
      };
      game_plays: {
        Row: {
          finished_at: string | null;
          game: Database['public']['Enums']['game'];
          id: string;
          started_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          finished_at?: string | null;
          game: Database['public']['Enums']['game'];
          id: string;
          started_at?: string;
          user_id: string;
        };
        Update: {
          finished_at?: string | null;
          game?: Database['public']['Enums']['game'];
          id?: string;
          started_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      game_profiles: {
        Row: {
          created_at: string;
          last_gift_on: string | null;
          nickname: string;
          on_board: boolean;
          outfit: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          last_gift_on?: string | null;
          nickname: string;
          on_board?: boolean;
          outfit?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          last_gift_on?: string | null;
          nickname?: string;
          on_board?: boolean;
          outfit?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      game_scores: {
        Row: {
          game: Database['public']['Enums']['game'];
          reached_at: string;
          score: number;
          user_id: string;
          week: string;
        };
        ComputedFields: never;
        Insert: {
          game: Database['public']['Enums']['game'];
          reached_at?: string;
          score: number;
          user_id: string;
          week: string;
        };
        Update: {
          game?: Database['public']['Enums']['game'];
          reached_at?: string;
          score?: number;
          user_id?: string;
          week?: string;
        };
        Relationships: [];
      };
      ingredients: {
        Row: {
          barcode: string | null;
          brand: string | null;
          category: Database['public']['Enums']['ingredient_category'];
          consumed_at: string | null;
          created_at: string;
          expiration_date: string | null;
          expiration_date_type: Database['public']['Enums']['expiration_date_type'] | null;
          id: string;
          image_url: string | null;
          name: string;
          normalized_name: string;
          notes: string | null;
          purchase_date: string | null;
          quantity: number | null;
          spot: string | null;
          storage_location: Database['public']['Enums']['storage_location'];
          unit: string | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          barcode?: string | null;
          brand?: string | null;
          category?: Database['public']['Enums']['ingredient_category'];
          consumed_at?: string | null;
          created_at?: string;
          expiration_date?: string | null;
          expiration_date_type?: Database['public']['Enums']['expiration_date_type'] | null;
          id?: string;
          image_url?: string | null;
          name: string;
          normalized_name?: never;
          notes?: string | null;
          purchase_date?: string | null;
          quantity?: number | null;
          spot?: string | null;
          storage_location: Database['public']['Enums']['storage_location'];
          unit?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          barcode?: string | null;
          brand?: string | null;
          category?: Database['public']['Enums']['ingredient_category'];
          consumed_at?: string | null;
          created_at?: string;
          expiration_date?: string | null;
          expiration_date_type?: Database['public']['Enums']['expiration_date_type'] | null;
          id?: string;
          image_url?: string | null;
          name?: string;
          normalized_name?: never;
          notes?: string | null;
          purchase_date?: string | null;
          quantity?: number | null;
          spot?: string | null;
          storage_location?: Database['public']['Enums']['storage_location'];
          unit?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      lessons_done: {
        Row: {
          done_on: string;
          lesson: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          done_on: string;
          lesson: string;
          user_id?: string;
        };
        Update: {
          done_on?: string;
          lesson?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      meal_plan_meals: {
        Row: {
          day: number;
          id: string;
          meal_plan_id: string;
          meal_type: Database['public']['Enums']['meal_type'];
          recipe_id: string;
          servings: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: number;
          id?: string;
          meal_plan_id: string;
          meal_type: Database['public']['Enums']['meal_type'];
          recipe_id: string;
          servings: number;
          user_id?: string;
        };
        Update: {
          day?: number;
          id?: string;
          meal_plan_id?: string;
          meal_type?: Database['public']['Enums']['meal_type'];
          recipe_id?: string;
          servings?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'meal_plan_meals_meal_plan_id_user_id_fkey';
            columns: ['meal_plan_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'meal_plans';
            referencedColumns: ['id', 'user_id'];
          },
          {
            foreignKeyName: 'meal_plan_meals_recipe_id_user_id_fkey';
            columns: ['recipe_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'recipes';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      meal_plans: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      my_foods: {
        Row: {
          calories: number | null;
          carbs: number | null;
          created_at: string;
          fat: number | null;
          id: string;
          name: string;
          protein: number | null;
          serving: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          calories?: number | null;
          carbs?: number | null;
          created_at?: string;
          fat?: number | null;
          id?: string;
          name: string;
          protein?: number | null;
          serving?: string | null;
          user_id?: string;
        };
        Update: {
          calories?: number | null;
          carbs?: number | null;
          created_at?: string;
          fat?: number | null;
          id?: string;
          name?: string;
          protein?: number | null;
          serving?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      planned_meals: {
        Row: {
          cooked_at: string | null;
          created_at: string;
          id: string;
          meal_type: Database['public']['Enums']['meal_type'];
          recipe_id: string;
          scheduled_date: string;
          servings: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          cooked_at?: string | null;
          created_at?: string;
          id?: string;
          meal_type: Database['public']['Enums']['meal_type'];
          recipe_id: string;
          scheduled_date: string;
          servings: number;
          user_id?: string;
        };
        Update: {
          cooked_at?: string | null;
          created_at?: string;
          id?: string;
          meal_type?: Database['public']['Enums']['meal_type'];
          recipe_id?: string;
          scheduled_date?: string;
          servings?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'planned_meals_recipe_id_user_id_fkey';
            columns: ['recipe_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'recipes';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      price_notes: {
        Row: {
          created_at: string;
          id: string;
          item_name: string;
          noted_on: string;
          price: number;
          quantity: number | null;
          store: string;
          unit: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          item_name: string;
          noted_on: string;
          price: number;
          quantity?: number | null;
          store: string;
          unit?: string | null;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          item_name?: string;
          noted_on?: string;
          price?: number;
          quantity?: number | null;
          store?: string;
          unit?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          cooking_experience: Database['public']['Enums']['cooking_experience'];
          created_at: string;
          full_name: string;
          household_size: number;
          id: string;
          onboarded_at: string | null;
          updated_at: string;
          weekly_budget: number | null;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          cooking_experience?: Database['public']['Enums']['cooking_experience'];
          created_at?: string;
          full_name?: string;
          household_size?: number;
          id: string;
          onboarded_at?: string | null;
          updated_at?: string;
          weekly_budget?: number | null;
        };
        Update: {
          avatar_url?: string | null;
          cooking_experience?: Database['public']['Enums']['cooking_experience'];
          created_at?: string;
          full_name?: string;
          household_size?: number;
          id?: string;
          onboarded_at?: string | null;
          updated_at?: string;
          weekly_budget?: number | null;
        };
        Relationships: [];
      };
      recipe_ingredients: {
        Row: {
          id: string;
          ingredient_name: string;
          is_essential: boolean;
          normalized_name: string;
          position: number;
          quantity: number | null;
          recipe_id: string;
          swap: string | null;
          unit: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          ingredient_name: string;
          is_essential?: boolean;
          normalized_name?: never;
          position?: number;
          quantity?: number | null;
          recipe_id: string;
          swap?: string | null;
          unit?: string | null;
          user_id?: string;
        };
        Update: {
          id?: string;
          ingredient_name?: string;
          is_essential?: boolean;
          normalized_name?: never;
          position?: number;
          quantity?: number | null;
          recipe_id?: string;
          swap?: string | null;
          unit?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'recipe_ingredients_recipe_id_user_id_fkey';
            columns: ['recipe_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'recipes';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      recipes: {
        Row: {
          cook_minutes: number;
          created_at: string;
          description: string;
          dietary_tags: string[];
          difficulty: Database['public']['Enums']['recipe_difficulty'];
          equipment: string[];
          id: string;
          image_url: string | null;
          instructions: NonNullable<Json>;
          is_favorite: boolean;
          meals: Database['public']['Enums']['recipe_meal'][];
          nutritional_information: Json | null;
          prep_minutes: number;
          servings: number;
          source: Database['public']['Enums']['recipe_source'];
          source_url: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          cook_minutes?: number;
          created_at?: string;
          description?: string;
          dietary_tags?: string[];
          difficulty: Database['public']['Enums']['recipe_difficulty'];
          equipment?: string[];
          id?: string;
          image_url?: string | null;
          instructions: NonNullable<Json>;
          is_favorite?: boolean;
          meals?: Database['public']['Enums']['recipe_meal'][];
          nutritional_information?: Json | null;
          prep_minutes?: number;
          servings: number;
          source?: Database['public']['Enums']['recipe_source'];
          source_url?: string | null;
          title: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          cook_minutes?: number;
          created_at?: string;
          description?: string;
          dietary_tags?: string[];
          difficulty?: Database['public']['Enums']['recipe_difficulty'];
          equipment?: string[];
          id?: string;
          image_url?: string | null;
          instructions?: NonNullable<Json>;
          is_favorite?: boolean;
          meals?: Database['public']['Enums']['recipe_meal'][];
          nutritional_information?: Json | null;
          prep_minutes?: number;
          servings?: number;
          source?: Database['public']['Enums']['recipe_source'];
          source_url?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      shopping_items: {
        Row: {
          category: Database['public']['Enums']['grocery_category'];
          cleared_at: string | null;
          created_at: string;
          estimated_price: number | null;
          id: string;
          ingredient_name: string;
          is_purchased: boolean;
          last_request: string | null;
          normalized_name: string;
          quantity: number | null;
          shopping_list_id: string;
          unit: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          category?: Database['public']['Enums']['grocery_category'];
          cleared_at?: string | null;
          created_at?: string;
          estimated_price?: number | null;
          id?: string;
          ingredient_name: string;
          is_purchased?: boolean;
          last_request?: string | null;
          normalized_name?: never;
          quantity?: number | null;
          shopping_list_id: string;
          unit?: string | null;
          user_id?: string;
        };
        Update: {
          category?: Database['public']['Enums']['grocery_category'];
          cleared_at?: string | null;
          created_at?: string;
          estimated_price?: number | null;
          id?: string;
          ingredient_name?: string;
          is_purchased?: boolean;
          last_request?: string | null;
          normalized_name?: never;
          quantity?: number | null;
          shopping_list_id?: string;
          unit?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'shopping_items_shopping_list_id_user_id_fkey';
            columns: ['shopping_list_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'shopping_lists';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      shopping_lists: {
        Row: {
          budget: number | null;
          created_at: string;
          id: string;
          is_current: boolean;
          name: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          budget?: number | null;
          created_at?: string;
          id?: string;
          is_current?: boolean;
          name: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          budget?: number | null;
          created_at?: string;
          id?: string;
          is_current?: boolean;
          name?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_preferences: {
        Row: {
          ai_allowed_at: string | null;
          allergies: string[];
          always_home: string[];
          created_at: string;
          daily_calories: number | null;
          daily_carbs: number | null;
          daily_fat: number | null;
          daily_protein: number | null;
          daily_water_ml: number | null;
          dietary_preferences: string[];
          disliked_ingredients: string[];
          favorite_cuisines: string[];
          favorite_foods: string[];
          food_goals: Database['public']['Enums']['food_goal'][];
          freezer_spots: string[];
          kitchen_equipment: string[];
          kitchen_notes: string;
          measures: string;
          notify_expiring: boolean;
          notify_planned_meals: boolean;
          notify_shopping: boolean;
          notify_weekly_planning: boolean;
          pantry_spots: string[];
          preferred_cooking_minutes: number | null;
          refrigerator_spots: string[];
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          ai_allowed_at?: string | null;
          allergies?: string[];
          always_home?: string[];
          created_at?: string;
          daily_calories?: number | null;
          daily_carbs?: number | null;
          daily_fat?: number | null;
          daily_protein?: number | null;
          daily_water_ml?: number | null;
          dietary_preferences?: string[];
          disliked_ingredients?: string[];
          favorite_cuisines?: string[];
          favorite_foods?: string[];
          food_goals?: Database['public']['Enums']['food_goal'][];
          freezer_spots?: string[];
          kitchen_equipment?: string[];
          kitchen_notes?: string;
          measures?: string;
          notify_expiring?: boolean;
          notify_planned_meals?: boolean;
          notify_shopping?: boolean;
          notify_weekly_planning?: boolean;
          pantry_spots?: string[];
          preferred_cooking_minutes?: number | null;
          refrigerator_spots?: string[];
          updated_at?: string;
          user_id: string;
        };
        Update: {
          ai_allowed_at?: string | null;
          allergies?: string[];
          always_home?: string[];
          created_at?: string;
          daily_calories?: number | null;
          daily_carbs?: number | null;
          daily_fat?: number | null;
          daily_protein?: number | null;
          daily_water_ml?: number | null;
          dietary_preferences?: string[];
          disliked_ingredients?: string[];
          favorite_cuisines?: string[];
          favorite_foods?: string[];
          food_goals?: Database['public']['Enums']['food_goal'][];
          freezer_spots?: string[];
          kitchen_equipment?: string[];
          kitchen_notes?: string;
          measures?: string;
          notify_expiring?: boolean;
          notify_planned_meals?: boolean;
          notify_shopping?: boolean;
          notify_weekly_planning?: boolean;
          pantry_spots?: string[];
          preferred_cooking_minutes?: number | null;
          refrigerator_spots?: string[];
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      add_missing_to_list: { Args: { p_items: Json }; Returns: number };
      add_saved_list: { Args: { p_list_id: string }; Returns: number };
      add_water: { Args: { p_day: string; p_ml: number }; Returns: number };
      get_diary_streak: { Args: { p_today: string }; Returns: number };
      add_shopping_item: {
        Args: {
          p_category: Database['public']['Enums']['grocery_category'];
          p_name: string;
          p_quantity?: number;
          p_request?: string;
          p_unit?: string;
        };
        Returns: {
          category: Database['public']['Enums']['grocery_category'];
          cleared_at: string | null;
          created_at: string;
          estimated_price: number | null;
          id: string;
          ingredient_name: string;
          is_purchased: boolean;
          last_request: string | null;
          normalized_name: string;
          quantity: number | null;
          shopping_list_id: string;
          unit: string | null;
          user_id: string;
        };
        SetofOptions: {
          from: '*';
          to: 'shopping_items';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      change_game_nickname: { Args: Record<PropertyKey, never>; Returns: undefined };
      count_game_deeds: {
        Args: { p_since: string; p_user: string; p_zone: string };
        Returns: number;
      };
      discard_ingredient: {
        Args: { p_ingredient_id: string; p_reason: Database['public']['Enums']['waste_reason'] };
        Returns: undefined;
      };
      finish_cooking: {
        Args: {
          p_feedback: Database['public']['Enums']['cooking_feedback'];
          p_food: Json;
          p_id: string;
          p_meal_id: string;
          p_recipe_id: string;
          p_servings: number;
          p_title: string;
          p_today: string;
        };
        Returns: undefined;
      };
      finish_game: { Args: { p_id: string; p_score: number }; Returns: undefined };
      game_week: { Args: Record<PropertyKey, never>; Returns: string };
      get_game_home: {
        Args: { p_game: Database['public']['Enums']['game']; p_zone: string };
        Returns: Json;
      };
      get_kitchen_overview: {
        Args: { p_attention_days: number; p_today: string };
        Returns: {
          needs_attention: number;
          ready_recipes: number;
          tracked_ingredients: number;
          upcoming_meals: number;
        }[];
      };
      known_time_zone: { Args: { p_zone: string }; Returns: string };
      new_game_nickname: { Args: Record<PropertyKey, never>; Returns: string };
      normalize_food_name: { Args: { name: string }; Returns: string };
      open_game_gift: { Args: { p_gift: string; p_zone: string }; Returns: undefined };
      plan_meals: {
        Args: { p_meals: Json; p_servings: number; p_user_id: string };
        Returns: string[];
      };
      put_away_shopping_items: { Args: { p_bought_on: string; p_items: Json }; Returns: undefined };
      report_app_error: {
        Args: {
          p_app_version: string;
          p_message: string;
          p_platform: string;
          p_screen: string;
          p_stack: string;
        };
        Returns: undefined;
      };
      report_content: {
        Args: {
          p_content: string;
          p_id: string;
          p_reason: Database['public']['Enums']['report_reason'];
        };
        Returns: undefined;
      };
      save_meal_plan: { Args: { p_id?: string; p_name: string; p_start: string }; Returns: string };
      save_shopping_list: { Args: { p_id?: string; p_name: string }; Returns: string };
      set_game_nickname: { Args: { p_user: string }; Returns: undefined };
      show_on_game_board: { Args: { p_shown: boolean }; Returns: undefined };
      start_ai_request: {
        Args: {
          p_feature: Database['public']['Enums']['ai_feature'];
          p_model: string;
          p_total_daily_limit: number;
          p_user_daily_limit: number;
          p_user_id: string;
          p_user_minute_limit: number;
        };
        Returns: Record<string, unknown>;
      };
      start_game: {
        Args: { p_game: Database['public']['Enums']['game']; p_id: string };
        Returns: undefined;
      };
      store_meal_plan: {
        Args: { p_meals: Json; p_recipes: Json; p_servings: number; p_user_id: string };
        Returns: string[];
      };
      store_recipe_suggestions: { Args: { p_recipes: Json; p_user_id: string }; Returns: string[] };
      use_meal_plan: {
        Args: { p_plan_id: string; p_start: string; p_today: string };
        Returns: string[];
      };
      wear_game_outfit: { Args: { p_outfit: string }; Returns: undefined };
    };
    Enums: {
      ai_feature:
        | 'ingredients_from_text'
        | 'ingredients_from_photo'
        | 'recipes'
        | 'meal_plan'
        | 'cooking_help'
        | 'meal_from_photo'
        | 'meal_from_text'
        | 'meal_change'
        | 'label_from_photo';
      ai_request_status: 'started' | 'succeeded' | 'refused' | 'unusable' | 'failed';
      cooking_experience: 'beginner' | 'intermediate' | 'advanced';
      cooking_feedback: 'loved' | 'liked' | 'disliked';
      expiration_date_type: 'manufacturer_label' | 'user_entered' | 'ai_estimated';
      food_goal: 'balanced' | 'plant_forward' | 'heart_conscious' | 'more_fiber' | 'active';
      game: 'fridge_catch';
      grocery_category:
        'produce' | 'meat_seafood' | 'dairy' | 'bakery' | 'frozen' | 'pantry' | 'other';
      ingredient_category:
        | 'fruits'
        | 'vegetables'
        | 'meat'
        | 'seafood'
        | 'dairy'
        | 'eggs'
        | 'grains'
        | 'pasta'
        | 'bread'
        | 'frozen_foods'
        | 'condiments'
        | 'spices'
        | 'beverages'
        | 'snacks'
        | 'other';
      meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
      recipe_difficulty: 'easy' | 'medium' | 'hard';
      recipe_meal: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert';
      recipe_source: 'ai' | 'manual';
      report_reason: 'unsafe' | 'allergy' | 'offensive' | 'wrong' | 'other';
      storage_location: 'refrigerator' | 'freezer' | 'pantry';
      waste_reason: 'expired' | 'spoiled' | 'leftover' | 'disliked' | 'other';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      ai_feature: [
        'ingredients_from_text',
        'ingredients_from_photo',
        'recipes',
        'meal_plan',
        'cooking_help',
        'meal_from_photo',
        'meal_from_text',
        'meal_change',
        'label_from_photo',
      ],
      ai_request_status: ['started', 'succeeded', 'refused', 'unusable', 'failed'],
      cooking_experience: ['beginner', 'intermediate', 'advanced'],
      cooking_feedback: ['loved', 'liked', 'disliked'],
      expiration_date_type: ['manufacturer_label', 'user_entered', 'ai_estimated'],
      food_goal: ['balanced', 'plant_forward', 'heart_conscious', 'more_fiber', 'active'],
      game: ['fridge_catch'],
      grocery_category: ['produce', 'meat_seafood', 'dairy', 'bakery', 'frozen', 'pantry', 'other'],
      ingredient_category: [
        'fruits',
        'vegetables',
        'meat',
        'seafood',
        'dairy',
        'eggs',
        'grains',
        'pasta',
        'bread',
        'frozen_foods',
        'condiments',
        'spices',
        'beverages',
        'snacks',
        'other',
      ],
      meal_type: ['breakfast', 'lunch', 'dinner', 'snack'],
      recipe_difficulty: ['easy', 'medium', 'hard'],
      recipe_meal: ['breakfast', 'lunch', 'dinner', 'snack', 'dessert'],
      recipe_source: ['ai', 'manual'],
      report_reason: ['unsafe', 'allergy', 'offensive', 'wrong', 'other'],
      storage_location: ['refrigerator', 'freezer', 'pantry'],
      waste_reason: ['expired', 'spoiled', 'leftover', 'disliked', 'other'],
    },
  },
} as const;
