export type UserRole = "admin" | "referent" | "medecin" | "interne";
export type DocumentLanguage = "fr" | "ar";
export type ReportStatus = "open" | "resolved";
export type ThemeMode = "light" | "dark";

export interface User {
  id: number;
  email: string;
  full_name: string;
  cnom_number: string | null;
  role: UserRole | string;
  tenant_id: number | null;
  is_active: boolean;
  two_factor_enabled?: boolean;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  role: string;
  full_name: string;
}

export interface RegisterWithInviteRequest {
  invite_code: string;
  email: string;
  password: string;
  full_name: string;
  cnom_number?: string | null;
}

export interface InvitationCreateRequest {
  email?: string | null;
  role: "admin" | "medecin" | "interne";
  tenant_id: number;
  expires_in_days: number;
}

export interface InvitationResponse {
  id: number;
  code: string;
  email: string | null;
  role: string;
  tenant_id: number;
  is_used: boolean;
  expires_at: string;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
}

// Stage 2 Preview Models (aligned with app/models.py & Trauma_Care cahier des charges)
export interface Citation {
  document_id: number;
  document_title: string;
  page_number: number;
  language: DocumentLanguage;
  excerpt: string;
  score?: number;
}

export interface ChatMessage {
  id: number;
  conversation_id: number;
  role: "user" | "assistant";
  content: string;
  citations_json: Citation[] | null;
  no_source_found?: boolean;
  created_at: string;
}

export interface Conversation {
  id: number;
  user_id: number;
  title: string;
  summary?: string;
  created_at: string;
  messages: ChatMessage[];
}

export interface MedicalDocument {
  id: number;
  title: string;
  language: DocumentLanguage;
  file_path: string;
  is_validated: boolean;
  summary: string;
  tenant_id: number;
  chunk_count: number;
  created_at: string;
}

export interface ClinicalReport {
  id: number;
  user_id: number;
  reporter_name: string;
  message_id: number;
  message_excerpt: string;
  conversation_title: string;
  reason: string;
  status: ReportStatus;
  created_at: string;
}

export interface ChecklistItem {
  id: string;
  label_fr: string;
  label_ar: string;
  checked: boolean;
}

export interface FractureChecklist {
  id: string;
  title_fr: string;
  title_ar: string;
  category_fr: string;
  category_ar: string;
  source_ref: string;
  items: ChecklistItem[];
}

export interface AppNotification {
  id: string;
  title_fr: string;
  title_ar: string;
  body_fr: string;
  body_ar: string;
  type: "corpus" | "account" | "report" | "system";
  read: boolean;
  created_at: string;
}

export interface ManagedAccount {
  id: number;
  full_name: string;
  email: string;
  cnom_number: string | null;
  role: UserRole;
  is_active: boolean;
  verified_by_admin: boolean;
  created_at: string;
}
