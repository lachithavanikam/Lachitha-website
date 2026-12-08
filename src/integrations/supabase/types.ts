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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_emails: {
        Row: {
          email: string
        }
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          created_at: string
          enquiry_id: string | null
          file_path: string
          id: string
          title: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          enquiry_id?: string | null
          file_path: string
          id?: string
          title: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          enquiry_id?: string | null
          file_path?: string
          id?: string
          title?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiries: {
        Row: {
          company_name: string
          country: string
          created_at: string
          destination_country: string
          email: string
          full_name: string
          grade: string
          id: string
          packaging: string
          product_category: string
          product_name: string
          quantity: string
          reference: string
          requirements: string
          status: string
          target_price: string
          type: string
          unit: string
          updated_at: string
          user_id: string | null
          whatsapp: string
        }
        Insert: {
          company_name?: string
          country?: string
          created_at?: string
          destination_country?: string
          email: string
          full_name: string
          grade?: string
          id?: string
          packaging?: string
          product_category?: string
          product_name?: string
          quantity?: string
          reference?: string
          requirements?: string
          status?: string
          target_price?: string
          type?: string
          unit?: string
          updated_at?: string
          user_id?: string | null
          whatsapp?: string
        }
        Update: {
          company_name?: string
          country?: string
          created_at?: string
          destination_country?: string
          email?: string
          full_name?: string
          grade?: string
          id?: string
          packaging?: string
          product_category?: string
          product_name?: string
          quantity?: string
          reference?: string
          requirements?: string
          status?: string
          target_price?: string
          type?: string
          unit?: string
          updated_at?: string
          user_id?: string | null
          whatsapp?: string
        }
        Relationships: []
      }
      enquiry_messages: {
        Row: {
          body: string
          created_at: string
          enquiry_id: string
          id: string
          sender_id: string
          sender_role: string
        }
        Insert: {
          body: string
          created_at?: string
          enquiry_id: string
          id?: string
          sender_id: string
          sender_role: string
        }
        Update: {
          body?: string
          created_at?: string
          enquiry_id?: string
          id?: string
          sender_id?: string
          sender_role?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiry_messages_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      market_locations: {
        Row: {
          city: string
          country: string
          created_at: string
          id: string
          is_visible: boolean
          kind: string
          note: string
          status: string
        }
        Insert: {
          city?: string
          country: string
          created_at?: string
          id?: string
          is_visible?: boolean
          kind: string
          note?: string
          status?: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string
          id?: string
          is_visible?: boolean
          kind?: string
          note?: string
          status?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          bulk_options: string
          category: string
          created_at: string
          description: string
          documentation: string[]
          grades: string[]
          id: string
          image_url: string
          is_active: boolean
          moq: string
          name: string
          origin: string
          packaging: string[]
          slug: string
          sort_order: number
          specifications: Json
          updated_at: string
          varieties: string[]
        }
        Insert: {
          bulk_options?: string
          category: string
          created_at?: string
          description?: string
          documentation?: string[]
          grades?: string[]
          id?: string
          image_url?: string
          is_active?: boolean
          moq?: string
          name: string
          origin?: string
          packaging?: string[]
          slug: string
          sort_order?: number
          specifications?: Json
          updated_at?: string
          varieties?: string[]
        }
        Update: {
          bulk_options?: string
          category?: string
          created_at?: string
          description?: string
          documentation?: string[]
          grades?: string[]
          id?: string
          image_url?: string
          is_active?: boolean
          moq?: string
          name?: string
          origin?: string
          packaging?: string[]
          slug?: string
          sort_order?: number
          specifications?: Json
          updated_at?: string
          varieties?: string[]
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string
          business_type: string
          company_name: string
          country: string
          created_at: string
          email: string
          full_name: string
          id: string
          updated_at: string
          website: string
          whatsapp: string
        }
        Insert: {
          address?: string
          business_type?: string
          company_name?: string
          country?: string
          created_at?: string
          email?: string
          full_name?: string
          id: string
          updated_at?: string
          website?: string
          whatsapp?: string
        }
        Update: {
          address?: string
          business_type?: string
          company_name?: string
          country?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          updated_at?: string
          website?: string
          whatsapp?: string
        }
        Relationships: []
      }
      quotations: {
        Row: {
          created_at: string
          currency: string
          enquiry_id: string
          id: string
          incoterm: string
          notes: string
          payment_terms: string
          price_unit: string
          product: string
          quantity: string
          responded_at: string | null
          status: string
          unit_price: number
          valid_until: string | null
        }
        Insert: {
          created_at?: string
          currency?: string
          enquiry_id: string
          id?: string
          incoterm?: string
          notes?: string
          payment_terms?: string
          price_unit?: string
          product?: string
          quantity?: string
          responded_at?: string | null
          status?: string
          unit_price: number
          valid_until?: string | null
        }
        Update: {
          created_at?: string
          currency?: string
          enquiry_id?: string
          id?: string
          incoterm?: string
          notes?: string
          payment_terms?: string
          price_unit?: string
          product?: string
          quantity?: string
          responded_at?: string | null
          status?: string
          unit_price?: number
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotations_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "buyer"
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
      app_role: ["admin", "buyer"],
    },
  },
} as const
