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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      batches: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      fee_changes: {
        Row: {
          created_at: string
          from_month: string
          id: string
          monthly_fee: number
          student_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          from_month: string
          id?: string
          monthly_fee: number
          student_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          from_month?: string
          id?: string
          monthly_fee?: number
          student_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_changes_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          mode: string
          month: string
          paid_on: string
          student_id: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          mode: string
          month: string
          paid_on?: string
          student_id: string
          user_id?: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          mode?: string
          month?: string
          paid_on?: string
          student_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          photo_key: string
          batches_enabled: boolean
          created_at: string
          email: string | null
          full_name: string
          id: string
          message_language: string
          upi_id: string | null
          user_type: string | null
        }
        Insert: {
          photo_key?: string
          batches_enabled?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          message_language?: string
          upi_id?: string | null
          user_type?: string | null
        }
        Update: {
          photo_key?: string
          batches_enabled?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          message_language?: string
          upi_id?: string | null
          user_type?: string | null
        }
        Relationships: []
      }
      reminders: {
        Row: {
          id: string
          month: string
          sent_at: string
          student_id: string
          user_id: string
        }
        Insert: {
          id?: string
          month: string
          sent_at?: string
          student_id: string
          user_id?: string
        }
        Update: {
          id?: string
          month?: string
          sent_at?: string
          student_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          aliases: string[]
          area: string
          city: string
          created_at: string
          id: string
          is_placeholder: boolean
          name: string
          slug: string
          board: string | null
        }
        Insert: {
          aliases?: string[]
          area?: string
          city?: string
          created_at?: string
          id?: string
          is_placeholder?: boolean
          name: string
          slug: string
          board?: string | null
        }
        Update: {
          aliases?: string[]
          area?: string
          city?: string
          created_at?: string
          id?: string
          is_placeholder?: boolean
          name?: string
          slug?: string
          board?: string | null
        }
        Relationships: []
      }
      societies: {
        Row: {
          aliases: string[]
          area: string
          city: string
          created_at: string
          id: string
          is_placeholder: boolean
          name: string
          slug: string
        }
        Insert: {
          aliases?: string[]
          area?: string
          city?: string
          created_at?: string
          id?: string
          is_placeholder?: boolean
          name: string
          slug: string
        }
        Update: {
          aliases?: string[]
          area?: string
          city?: string
          created_at?: string
          id?: string
          is_placeholder?: boolean
          name?: string
          slug?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          school_id: string | null
          society_id: string | null
          grade: number | null
          board: string | null
          consent_at: string | null
          consent_method: string | null
          listing_consent: boolean
          active: boolean
          batch_id: string | null
          created_at: string
          due_day: number
          id: string
          joining_date: string
          left_reason: string | null
          message_language: string | null
          monthly_fee: number
          name: string
          parent_name: string
          parent_phone: string
          school: string | null
          society: string | null
          subjects: string[]
          user_id: string
        }
        Insert: {
          school_id?: string | null
          society_id?: string | null
          grade?: number | null
          board?: string | null
          consent_at?: string | null
          consent_method?: string | null
          listing_consent?: boolean
          active?: boolean
          batch_id?: string | null
          created_at?: string
          due_day?: number
          id?: string
          joining_date?: string
          left_reason?: string | null
          message_language?: string | null
          monthly_fee: number
          name: string
          parent_name?: string
          parent_phone: string
          school?: string | null
          society?: string | null
          subjects?: string[]
          user_id?: string
        }
        Update: {
          school_id?: string | null
          society_id?: string | null
          grade?: number | null
          board?: string | null
          consent_at?: string | null
          consent_method?: string | null
          listing_consent?: boolean
          active?: boolean
          batch_id?: string | null
          created_at?: string
          due_day?: number
          id?: string
          joining_date?: string
          left_reason?: string | null
          message_language?: string | null
          monthly_fee?: number
          name?: string
          parent_name?: string
          parent_phone?: string
          school?: string | null
          society?: string | null
          subjects?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_payments: {
        Row: {
          emailed_at: string | null
          amount: number
          created_at: string
          id: string
          reviewed_at: string | null
          screenshot_path: string | null
          status: string
          user_email: string | null
          user_id: string
          user_name: string | null
          utr: string
        }
        Insert: {
          emailed_at?: string | null
          amount?: number
          created_at?: string
          id?: string
          reviewed_at?: string | null
          screenshot_path?: string | null
          status?: string
          user_email?: string | null
          user_id: string
          user_name?: string | null
          utr: string
        }
        Update: {
          emailed_at?: string | null
          amount?: number
          created_at?: string
          id?: string
          reviewed_at?: string | null
          screenshot_path?: string | null
          status?: string
          user_email?: string | null
          user_id?: string
          user_name?: string | null
          utr?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          notice: string | null
          paid_until: string | null
          pending_until: string | null
          status: string
          trial_ends_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          notice?: string | null
          paid_until?: string | null
          pending_until?: string | null
          status?: string
          trial_ends_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          notice?: string | null
          paid_until?: string | null
          pending_until?: string | null
          status?: string
          trial_ends_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tutor_profiles: {
        Row: {
          society_id: string | null
          achievements: string
          area: string
          batch_size: string
          bio: string
          boards: string[]
          city: string
          classes: string[]
          created_at: string
          enquiry_phone: string | null
          experience_years: number | null
          fee_from: number | null
          fee_note: string
          fee_to: number | null
          headline: string
          languages: string[]
          modes: string[]
          photo_url: string | null
          published: boolean
          qualifications: string
          show_retention: boolean
          show_schools: boolean
          show_societies: boolean
          slug: string | null
          society: string
          strengths: string[]
          strengths_note: string
          subjects: string[]
          timings: string
          updated_at: string
          user_id: string
        }
        Insert: {
          society_id?: string | null
          achievements?: string
          area?: string
          batch_size?: string
          bio?: string
          boards?: string[]
          city?: string
          classes?: string[]
          created_at?: string
          enquiry_phone?: string | null
          experience_years?: number | null
          fee_from?: number | null
          fee_note?: string
          fee_to?: number | null
          headline?: string
          languages?: string[]
          modes?: string[]
          photo_url?: string | null
          published?: boolean
          qualifications?: string
          show_retention?: boolean
          show_schools?: boolean
          show_societies?: boolean
          slug?: string | null
          society?: string
          strengths?: string[]
          strengths_note?: string
          subjects?: string[]
          timings?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          society_id?: string | null
          achievements?: string
          area?: string
          batch_size?: string
          bio?: string
          boards?: string[]
          city?: string
          classes?: string[]
          created_at?: string
          enquiry_phone?: string | null
          experience_years?: number | null
          fee_from?: number | null
          fee_note?: string
          fee_to?: number | null
          headline?: string
          languages?: string[]
          modes?: string[]
          photo_url?: string | null
          published?: boolean
          qualifications?: string
          show_retention?: boolean
          show_schools?: boolean
          show_societies?: boolean
          slug?: string | null
          society?: string
          strengths?: string[]
          strengths_note?: string
          subjects?: string[]
          timings?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tutor_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_write: { Args: { _uid: string }; Returns: boolean }
      get_my_retention: { Args: never; Returns: Json }
      find_schools: {
        Args: { _q: string; _limit?: number }
        Returns: { id: string; name: string; slug: string; area: string; city: string; board: string | null; is_placeholder: boolean }[]
      }
      find_societies: {
        Args: { _q: string; _limit?: number }
        Returns: { id: string; name: string; slug: string; area: string; city: string; is_placeholder: boolean }[]
      }
      claim_payment_email: { Args: { _path: string }; Returns: string | null }
      get_pay_info: {
        Args: { _tutor: string }
        Returns: {
          name: string
          upi_id: string
        }[]
      }
      get_public_profile: { Args: { _slug: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_slug_available: { Args: { _slug: string }; Returns: boolean }
      retention_stats: {
        Args: { _today?: string; _uid: string }
        Returns: Json
      }
      review_subscription_payment: {
        Args: { _approve: boolean; _payment_id: string }
        Returns: undefined
      }
      submit_subscription_payment: {
        Args: { _screenshot_path: string; _utr: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
