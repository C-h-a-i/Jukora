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
      reviews: {
        Row: {
          id: string
          tutor_id: string
          invite_id: string
          rating: number
          tags: string[]
          body: string
          status: string
          hold_reason: string | null
          report_count: number
          tutor_reply: string | null
          reply_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tutor_id?: string
          invite_id?: string
          rating?: number
          tags?: string[]
          body?: string
          status?: string
          hold_reason?: string | null
          report_count?: number
          tutor_reply?: string | null
          reply_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tutor_id?: string
          invite_id?: string
          rating?: number
          tags?: string[]
          body?: string
          status?: string
          hold_reason?: string | null
          report_count?: number
          tutor_reply?: string | null
          reply_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      review_invites: {
        Row: {
          id: string
          tutor_id: string
          student_id: string | null
          token_hash: string
          created_at: string
        }
        Insert: {
          id?: string
          tutor_id?: string
          student_id?: string | null
          token_hash?: string
          created_at?: string
        }
        Update: {
          id?: string
          tutor_id?: string
          student_id?: string | null
          token_hash?: string
          created_at?: string
        }
        Relationships: []
      }
      enquiries: {
        Row: {
          id: string
          tutor_id: string
          created_at: string
          parent_name: string
          phone: string
          grade: number | null
          subject: string
          place: string
          level: string | null
          mode: string | null
          preferred_time: string
          message: string
          consent_at: string
          status: string
          status_at: string
          student_id: string | null
        }
        Insert: {
          id?: string
          tutor_id?: string
          created_at?: string
          parent_name?: string
          phone?: string
          grade?: number | null
          subject?: string
          place?: string
          level?: string | null
          mode?: string | null
          preferred_time?: string
          message?: string
          consent_at?: string
          status?: string
          status_at?: string
          student_id?: string | null
        }
        Update: {
          id?: string
          tutor_id?: string
          created_at?: string
          parent_name?: string
          phone?: string
          grade?: number | null
          subject?: string
          place?: string
          level?: string | null
          mode?: string | null
          preferred_time?: string
          message?: string
          consent_at?: string
          status?: string
          status_at?: string
          student_id?: string | null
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
          batches_enabled: boolean
          created_at: string
          email: string | null
          full_name: string
          id: string
          message_language: string
          photo_key: string
          upi_id: string | null
          user_type: string | null
        }
        Insert: {
          batches_enabled?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          message_language?: string
          photo_key?: string
          upi_id?: string | null
          user_type?: string | null
        }
        Update: {
          batches_enabled?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          message_language?: string
          photo_key?: string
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
      retention_archive: {
        Row: {
          archived_at: string
          completed: boolean
          id: number
          listed: boolean
          paid_months: string[]
          user_id: string
        }
        Insert: {
          archived_at?: string
          completed?: boolean
          id?: never
          listed?: boolean
          paid_months: string[]
          user_id: string
        }
        Update: {
          archived_at?: string
          completed?: boolean
          id?: never
          listed?: boolean
          paid_months?: string[]
          user_id?: string
        }
        Relationships: []
      }
      schools: {
        Row: {
          aliases: string[]
          area: string
          board: string | null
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
          board?: string | null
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
          board?: string | null
          city?: string
          created_at?: string
          id?: string
          is_placeholder?: boolean
          name?: string
          slug?: string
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
          active: boolean
          batch_id: string | null
          board: string | null
          consent_at: string | null
          consent_method: string | null
          created_at: string
          due_day: number
          grade: number | null
          id: string
          joining_date: string
          left_reason: string | null
          listing_consent: boolean
          message_language: string | null
          monthly_fee: number
          name: string
          parent_name: string
          parent_phone: string
          school: string | null
          school_id: string | null
          society: string | null
          society_id: string | null
          subjects: string[]
          user_id: string
        }
        Insert: {
          active?: boolean
          batch_id?: string | null
          board?: string | null
          consent_at?: string | null
          consent_method?: string | null
          created_at?: string
          due_day?: number
          grade?: number | null
          id?: string
          joining_date?: string
          left_reason?: string | null
          listing_consent?: boolean
          message_language?: string | null
          monthly_fee: number
          name: string
          parent_name?: string
          parent_phone: string
          school?: string | null
          school_id?: string | null
          society?: string | null
          society_id?: string | null
          subjects?: string[]
          user_id?: string
        }
        Update: {
          active?: boolean
          batch_id?: string | null
          board?: string | null
          consent_at?: string | null
          consent_method?: string | null
          created_at?: string
          due_day?: number
          grade?: number | null
          id?: string
          joining_date?: string
          left_reason?: string | null
          listing_consent?: boolean
          message_language?: string | null
          monthly_fee?: number
          name?: string
          parent_name?: string
          parent_phone?: string
          school?: string | null
          school_id?: string | null
          society?: string | null
          society_id?: string | null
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
          {
            foreignKeyName: "students_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_society_id_fkey"
            columns: ["society_id"]
            isOneToOne: false
            referencedRelation: "societies"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_payments: {
        Row: {
          amount: number
          created_at: string
          emailed_at: string | null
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
          amount?: number
          created_at?: string
          emailed_at?: string | null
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
          amount?: number
          created_at?: string
          emailed_at?: string | null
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
          og_image_url: string | null
          published: boolean
          qualifications: string
          show_retention: boolean
          show_schools: boolean
          show_societies: boolean
          slug: string | null
          society: string
          society_id: string | null
          strengths: string[]
          strengths_note: string
          subjects: string[]
          timings: string
          updated_at: string
          user_id: string
        }
        Insert: {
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
          og_image_url?: string | null
          published?: boolean
          qualifications?: string
          show_retention?: boolean
          show_schools?: boolean
          show_societies?: boolean
          slug?: string | null
          society?: string
          society_id?: string | null
          strengths?: string[]
          strengths_note?: string
          subjects?: string[]
          timings?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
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
          og_image_url?: string | null
          published?: boolean
          qualifications?: string
          show_retention?: boolean
          show_schools?: boolean
          show_societies?: boolean
          slug?: string | null
          society?: string
          society_id?: string | null
          strengths?: string[]
          strengths_note?: string
          subjects?: string[]
          timings?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tutor_profiles_society_id_fkey"
            columns: ["society_id"]
            isOneToOne: false
            referencedRelation: "societies"
            referencedColumns: ["id"]
          },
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
      claim_payment_email: { Args: { _path: string }; Returns: string }
      search_tutors: {
        Args: {
          _school?: string | null
          _society?: string | null
          _place?: string | null
          _place_kind?: string | null
          _grade?: number | null
          _subject?: string | null
          _level?: string | null
          _budget_min?: number | null
          _budget_max?: number | null
          _mode?: string | null
          _limit?: number
          _offset?: number
        }
        Returns: Json
      }
      sitemap_entries: { Args: never; Returns: { path: string; lastmod: string }[] }
      get_place: { Args: { _kind: string; _slug: string }; Returns: Json }
      create_enquiry: {
        Args: {
          _slug: string
          _name: string
          _phone: string
          _consent: boolean
          _grade?: number | null
          _subject?: string
          _place?: string
          _level?: string | null
          _mode?: string | null
          _preferred_time?: string
          _message?: string
        }
        Returns: Json
      }
      record_profile_view: { Args: { _slug: string; _visitor: string }; Returns: undefined }
      get_my_growth: { Args: never; Returns: Json }
      create_review_invite: { Args: { _student_id: string }; Returns: Json }
      get_review_invite: { Args: { _token: string }; Returns: Json }
      submit_review: { Args: { _token: string; _rating: number; _tags: string[]; _body: string }; Returns: Json }
      delete_my_review: { Args: { _token: string }; Returns: Json }
      reply_to_review: { Args: { _review_id: string; _reply: string }; Returns: Json }
      report_review: { Args: { _review_id: string; _reporter: string; _reason?: string }; Returns: Json }
      moderate_review: { Args: { _review_id: string; _action: string }; Returns: Json }
      get_public_reviews: { Args: { _slug: string }; Returns: Json }
      review_queue: {
        Args: never
        Returns: {
          id: string
          tutor_name: string
          tutor_slug: string | null
          rating: number
          tags: string[]
          body: string
          status: string
          hold_reason: string | null
          report_count: number
          reasons: string[]
          created_at: string
        }[]
      }
      request_tutor: {
        Args: {
          _name: string
          _phone: string
          _consent: boolean
          _school?: string | null
          _society?: string | null
          _place?: string | null
          _grade?: number | null
          _subject?: string | null
          _level?: string | null
          _budget_max?: number | null
          _mode?: string | null
          _note?: string
        }
        Returns: Json
      }
      get_matching_leads: {
        Args: { _limit?: number }
        Returns: {
          id: string
          created_at: string
          parent_name: string
          phone: string
          place_name: string | null
          area: string
          grade: number | null
          subject: string | null
          level: string | null
          budget_max: number | null
          mode: string | null
          note: string
          local: boolean
        }[]
      }
      demand_heatmap: {
        Args: { _days?: number }
        Returns: { place_name: string; area: string; subject: string; band: string; leads: number; open_leads: number; tutors: number }[]
      }
      find_schools: {
        Args: { _limit?: number; _q: string }
        Returns: {
          area: string
          board: string
          city: string
          id: string
          is_placeholder: boolean
          name: string
          slug: string
        }[]
      }
      find_societies: {
        Args: { _limit?: number; _q: string }
        Returns: {
          area: string
          city: string
          id: string
          is_placeholder: boolean
          name: string
          slug: string
        }[]
      }
      get_my_retention: { Args: never; Returns: Json }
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
      normalize_place_name: { Args: { _s: string }; Returns: string }
      normalize_subject: { Args: { _s: string }; Returns: string }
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
