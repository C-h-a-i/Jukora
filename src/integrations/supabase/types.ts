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
      app_settings: {
        Row: {
          billing_enabled: boolean
          id: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          billing_enabled?: boolean
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          billing_enabled?: boolean
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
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
      demand_leads: {
        Row: {
          area: string
          budget_max: number | null
          consent_at: string
          created_at: string
          grade: number | null
          id: string
          level: string | null
          mode: string | null
          note: string
          parent_name: string
          phone: string
          place_text: string | null
          school_id: string | null
          society_id: string | null
          status: string
          subject: string | null
        }
        Insert: {
          area?: string
          budget_max?: number | null
          consent_at?: string
          created_at?: string
          grade?: number | null
          id?: string
          level?: string | null
          mode?: string | null
          note?: string
          parent_name: string
          phone: string
          place_text?: string | null
          school_id?: string | null
          society_id?: string | null
          status?: string
          subject?: string | null
        }
        Update: {
          area?: string
          budget_max?: number | null
          consent_at?: string
          created_at?: string
          grade?: number | null
          id?: string
          level?: string | null
          mode?: string | null
          note?: string
          parent_name?: string
          phone?: string
          place_text?: string | null
          school_id?: string | null
          society_id?: string | null
          status?: string
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "demand_leads_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demand_leads_society_id_fkey"
            columns: ["society_id"]
            isOneToOne: false
            referencedRelation: "societies"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiries: {
        Row: {
          consent_at: string
          created_at: string
          grade: number | null
          id: string
          level: string | null
          message: string
          mode: string | null
          parent_name: string
          phone: string
          place: string
          preferred_time: string
          status: string
          status_at: string
          student_id: string | null
          subject: string
          tutor_id: string
        }
        Insert: {
          consent_at?: string
          created_at?: string
          grade?: number | null
          id?: string
          level?: string | null
          message?: string
          mode?: string | null
          parent_name: string
          phone: string
          place?: string
          preferred_time?: string
          status?: string
          status_at?: string
          student_id?: string | null
          subject?: string
          tutor_id: string
        }
        Update: {
          consent_at?: string
          created_at?: string
          grade?: number | null
          id?: string
          level?: string | null
          message?: string
          mode?: string | null
          parent_name?: string
          phone?: string
          place?: string
          preferred_time?: string
          status?: string
          status_at?: string
          student_id?: string | null
          subject?: string
          tutor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiries_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enquiries_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
      profile_view_hits: {
        Row: {
          day: string
          hash: string
        }
        Insert: {
          day: string
          hash: string
        }
        Update: {
          day?: string
          hash?: string
        }
        Relationships: []
      }
      profile_views: {
        Row: {
          day: string
          tutor_id: string
          views: number
        }
        Insert: {
          day: string
          tutor_id: string
          views?: number
        }
        Update: {
          day?: string
          tutor_id?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "profile_views_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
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
      review_invites: {
        Row: {
          created_at: string
          id: string
          student_id: string | null
          token_hash: string
          tutor_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          student_id?: string | null
          token_hash: string
          tutor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          student_id?: string | null
          token_hash?: string
          tutor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_invites_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_invites_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      review_reports: {
        Row: {
          created_at: string
          reason: string
          reporter_hash: string
          review_id: string
        }
        Insert: {
          created_at?: string
          reason?: string
          reporter_hash: string
          review_id: string
        }
        Update: {
          created_at?: string
          reason?: string
          reporter_hash?: string
          review_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_reports_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          body: string
          created_at: string
          hold_reason: string | null
          id: string
          invite_id: string
          rating: number
          reply_at: string | null
          report_count: number
          status: string
          tags: string[]
          tutor_id: string
          tutor_reply: string | null
          updated_at: string
        }
        Insert: {
          body?: string
          created_at?: string
          hold_reason?: string | null
          id?: string
          invite_id: string
          rating: number
          reply_at?: string | null
          report_count?: number
          status?: string
          tags?: string[]
          tutor_id: string
          tutor_reply?: string | null
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          hold_reason?: string | null
          id?: string
          invite_id?: string
          rating?: number
          reply_at?: string | null
          report_count?: number
          status?: string
          tags?: string[]
          tutor_id?: string
          tutor_reply?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: true
            referencedRelation: "review_invites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
          og_image_url: string | null
          photo_url: string | null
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
          og_image_url?: string | null
          photo_url?: string | null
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
          og_image_url?: string | null
          photo_url?: string | null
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
      billing_enabled: { Args: never; Returns: boolean }
      billing_status: { Args: never; Returns: Json }
      can_write: { Args: { _uid: string }; Returns: boolean }
      claim_payment_email: { Args: { _path: string }; Returns: string }
      create_enquiry: {
        Args: {
          _consent: boolean
          _grade?: number
          _level?: string
          _message?: string
          _mode?: string
          _name: string
          _phone: string
          _place?: string
          _preferred_time?: string
          _slug: string
          _subject?: string
        }
        Returns: Json
      }
      create_review_invite: { Args: { _student_id: string }; Returns: Json }
      delete_my_review: { Args: { _token: string }; Returns: Json }
      demand_heatmap: {
        Args: { _days?: number }
        Returns: {
          area: string
          band: string
          leads: number
          open_leads: number
          place_name: string
          subject: string
          tutors: number
        }[]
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
      get_matching_leads: {
        Args: { _limit?: number }
        Returns: {
          area: string
          budget_max: number
          created_at: string
          grade: number
          id: string
          level: string
          local: boolean
          mode: string
          note: string
          parent_name: string
          phone: string
          place_name: string
          subject: string
        }[]
      }
      get_my_growth: { Args: never; Returns: Json }
      get_my_retention: { Args: never; Returns: Json }
      get_pay_info: {
        Args: { _tutor: string }
        Returns: {
          name: string
          upi_id: string
        }[]
      }
      get_place: { Args: { _kind: string; _slug: string }; Returns: Json }
      get_public_profile: { Args: { _slug: string }; Returns: Json }
      get_public_reviews: { Args: { _slug: string }; Returns: Json }
      get_review_invite: { Args: { _token: string }; Returns: Json }
      grade_band: { Args: { _grade: number }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_slug_available: { Args: { _slug: string }; Returns: boolean }
      level_strengths: { Args: { _level: string }; Returns: string[] }
      moderate_review: {
        Args: { _action: string; _review_id: string }
        Returns: Json
      }
      normalize_place_name: { Args: { _s: string }; Returns: string }
      normalize_subject: { Args: { _s: string }; Returns: string }
      profile_completeness: {
        Args: { tp: Database["public"]["Tables"]["tutor_profiles"]["Row"] }
        Returns: number
      }
      purge_old_enquiries: { Args: never; Returns: number }
      record_profile_view: {
        Args: { _slug: string; _visitor: string }
        Returns: undefined
      }
      reply_to_review: {
        Args: { _reply: string; _review_id: string }
        Returns: Json
      }
      report_review: {
        Args: { _reason?: string; _reporter: string; _review_id: string }
        Returns: Json
      }
      request_tutor: {
        Args: {
          _budget_max?: number
          _consent: boolean
          _grade?: number
          _level?: string
          _mode?: string
          _name: string
          _note?: string
          _phone: string
          _place?: string
          _school?: string
          _society?: string
          _subject?: string
        }
        Returns: Json
      }
      retention_stats: {
        Args: { _today?: string; _uid: string }
        Returns: Json
      }
      review_needs_hold: { Args: { _body: string }; Returns: string }
      review_queue: {
        Args: never
        Returns: {
          body: string
          created_at: string
          hold_reason: string
          id: string
          rating: number
          reasons: string[]
          report_count: number
          status: string
          tags: string[]
          tutor_name: string
          tutor_slug: string
        }[]
      }
      review_subscription_payment: {
        Args: { _approve: boolean; _payment_id: string }
        Returns: undefined
      }
      review_token_hash: { Args: { _token: string }; Returns: string }
      search_tutors: {
        Args: {
          _budget_max?: number
          _budget_min?: number
          _grade?: number
          _level?: string
          _limit?: number
          _mode?: string
          _offset?: number
          _place?: string
          _place_kind?: string
          _school?: string
          _society?: string
          _subject?: string
        }
        Returns: Json
      }
      set_billing: {
        Args: { _enabled: boolean; _trial_days?: number }
        Returns: Json
      }
      sitemap_entries: {
        Args: never
        Returns: {
          lastmod: string
          path: string
        }[]
      }
      submit_review: {
        Args: {
          _body: string
          _rating: number
          _tags: string[]
          _token: string
        }
        Returns: Json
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
