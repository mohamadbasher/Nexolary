import type { ColumnType, Generated } from "kysely";

type Ts = ColumnType<Date, Date | string | undefined, Date | string>;
type TsNull = ColumnType<Date | null, Date | string | null | undefined, Date | string | null>;
type Json = ColumnType<Record<string, unknown>, string | undefined, string>;

export type Stage = "new" | "contacted" | "qualified" | "meeting" | "proposal_sent" | "won" | "lost";
export type Role = "owner" | "sales" | "editor" | "analyst";
export type JobStatus = "queued" | "sending" | "sent" | "retry" | "blocked";

export interface DB {
  staff: { user_id: string; role: Role; display_name: string; active: Generated<boolean>; created_at: Generated<Date> };
  lead: {
    id: string; receipt: string; attempt_key: string; payload_hash: string; locale: string; reply_language: string; market: string;
    name: string; company: string; service: string; channel: string; email: string; phone_e164: string; tools: string; notes: string;
    contact_time: string; timezone: string; ctx_service: string | null; ctx_demo: string | null; ctx_industry: string | null; ctx_src: string | null;
    stage: Generated<Stage>; assignee: string | null; next_action: Generated<string>; next_action_at: TsNull;
    possible_duplicate: Generated<boolean>; version: Generated<number>; created_at: Generated<Date>; updated_at: Ts;
  };
  lead_event: { id: Generated<string>; lead_id: string; actor: string | null; kind: string; detail: Json; created_at: Generated<Date> };
  lead_note: { id: Generated<string>; lead_id: string; author: string; body: string; created_at: Generated<Date> };
  consent_record: { id: Generated<string>; lead_id: string; kind: "privacy_ack" | "marketing"; granted: boolean; text_version: string; locale: string; created_at: Generated<Date> };
  notification_job: {
    id: Generated<string>; lead_id: string; kind: string; status: Generated<JobStatus>; attempts: Generated<number>; max_attempts: Generated<number>;
    next_at: Ts; lease_until: TsNull; last_error: string | null; sent_at: TsNull; created_at: Generated<Date>;
  };
  audit_event: { id: Generated<string>; actor: string | null; action: string; target: string | null; detail: Json; created_at: Generated<Date> };
  content_revision: {
    id: Generated<string>; locale: string; key: string; value: string; status: Generated<"draft" | "approved" | "rolled_back">;
    author: string; approved_by: string | null; created_at: Generated<Date>; approved_at: TsNull;
  };
  event: { id: Generated<string>; name: string; locale: string | null; dims: Json; day: ColumnType<string, string | undefined, string>; created_at: Generated<Date> };
  intake_throttle: { bucket: string; window_at: Ts; hits: number };
  dev_mail: { id: Generated<string>; to_addr: string; subject: string; body: string; created_at: Generated<Date> };
  user: { id: string; name: string; email: string; emailVerified: boolean; image: string | null; createdAt: Ts; updatedAt: Ts; twoFactorEnabled: boolean | null };
  session: { id: string; userId: string; token: string; expiresAt: Ts };
}
