import type { InspectorImage } from "@/lib/regions";
import type { Precedent } from "@/lib/review-extras";
import type { Finding, ReviewStats } from "@/lib/types";

export interface Draft {
  id: string; title: string; content_type: string; text: string; intent: { goal: string; audience: string; cta: string; confidential?: boolean; locked?: string[]; demo?: string };
  images: ({ name: string; alt: string; dataUrl: string; colours: { hex: string; share: number }[]; ocr: string; ocr_ok?: boolean; logo?: import("@/lib/logo").LogoMatch | null; vision?: { text: string; people: { description: string; kind: string }[] } | null } & InspectorImage)[];
  assets?: { name: string; text: string }[];
  impact?: { reason: string; at: string } | null;
  status: string; risk_tier: string | null; risk_reasons: string[]; version: number; kit_version: number; author: string; mode: string; stats: Partial<ReviewStats>;
}
export interface Ev { id: number; actor: string; role: string; action: string; detail: Record<string, unknown>; at: string }
export interface Receipt { id: string; text_hash: string; approved_text: string; kit_version: number; approver: string; approver_role: string; at: string; findings_summary: Record<string, unknown> }
/** A stored finding also carries when it was raised and on which version of the draft. */
export type StoredFinding = Finding & { created_at?: string; draft_version?: number };
export interface Data { draft: Draft; findings: StoredFinding[]; events: Ev[]; versions: { version: number; text: string; note: string; at: string }[]; receipt: Receipt | null; precedents?: Record<string, Precedent> }
