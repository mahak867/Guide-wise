import { EXCEPTION } from "@/lib/approval";
import type { Finding } from "@/lib/types";
import type { Draft, Ev, StoredFinding } from "./types";

export const SEV_ORDER = { critical: 0, major: 1, minor: 2 } as const;
/** Open findings in the order the list shows them: most severe first, then by where they are. */
export const sortOpen = (findings: StoredFinding[]) => findings.filter((f) => f.state === "open").sort((x, y) => SEV_ORDER[x.severity] - SEV_ORDER[y.severity] || (x.location ?? "").localeCompare(y.location ?? ""));
/** Which finding is expanded: the one picked, or the first when none is ("" means all are collapsed). */
export const expandedOf = (open: Finding[], active: string | null) => (active === "" ? null : open.some((x) => x.id === active) ? active : open[0]?.id ?? null);
export const UNDO_MS = 10_000;
export const SHORTCUTS: [string, string][] = [["J or ↓", "Next finding"], ["K or ↑", "Previous finding"], ["Enter or Space", "Expand or collapse the finding"], ["A", "Accept the finding's fix"], ["D", "Dismiss the finding (choose a reason)"], ["U", "Undo the fix just accepted"], ["?", "Show or hide these shortcuts"], ["Esc", "Close this help or the undo notice"]];

export const REASONS = ["The rule is unclear", "The rule does not apply to this content", "The flag is wrong", EXCEPTION];
export const todayIso = () => new Date().toISOString().slice(0, 10);

/** Which kind of check raised a finding, in a word and in one sentence. */
export function checkOf(f: Finding, category?: string): { label: string; short: string; how: string } {
  if (category === "visual-people") return { label: "AI vision", short: "AI vision", how: "An AI vision model looked at the creative and described the people shown; publishing a person needs a consent record." };
  if (category === "consistency") return { label: "Consistency check", short: "Consistency", how: "Code compared the prices, figures, dates and promo codes in the caption, each image and each document, and found two that disagree." };
  if (f.origin === "ai") return { label: "AI check", short: "AI", how: "A language model judged the words against the rule's guidance, twice; the verifier confirmed the quote is really there and the rule exists." };
  if (f.check_type === "visual") return { label: "Image check", short: "Image", how: "Code measured the image in the browser (colours, contrast, logo, alt text) or ran the text rules on the words read from it." };
  if (f.check_type === "claims") return { label: "Code check: claims", short: "Code", how: "Code compared the figure or claim with the Facts Register: its value, its dates and the disclosure it needs." };
  return { label: "Code check", short: "Code", how: "A fixed rule in code (a word list, a pattern or a limit) matched these exact words. The same text always gives the same result." };
}

/** "Text", "Image 1 (sample-creative.png)", "Landing page (document 2)". */
export function whereOf(location: string | undefined, d: Draft): string {
  if (location?.startsWith("image:")) { const n = Number(location.slice(6)); const img = d.images?.[n - 1]; return `Image ${n}${img ? ` (${img.name})` : ""}`; }
  if (location?.startsWith("asset:")) { const n = Number(location.slice(6)); const a = d.assets?.[n - 1]; return a ? `${a.name[0].toUpperCase()}${a.name.slice(1)} (document ${n})` : `Document ${n}`; }
  return "Draft text";
}

/** The risk reasons in plain words, with rule titles in place of bare IDs. */
export function plainReasons(reasons: string[], title: (id: string) => string, liveCritical: number): string[] {
  return reasons.map((r) => {
    const m = /^Outcome, claim or regulated content was flagged \(([^)]+)\)/.exec(r);
    if (m) {
      const ids = m[1].split(/,\s*/);
      return `A rule about outcomes, claims or regulated content was flagged: ${ids.map((id) => `${title(id)} (${id})`).join("; ")}. This counts even after a fix is accepted, so the compliance reviewer sees what was claimed.`;
    }
    const c = /^(\d+) critical findings? still unresolved/.exec(r);
    // The stored reason is from the last review run or submission; the count of open critical findings is live.
    if (c) return liveCritical > 0
      ? `${liveCritical} critical finding${liveCritical === 1 ? " is" : "s are"} still open.`
      : `${c[1]} critical finding${c[1] === "1" ? " was" : "s were"} open when the risk was set; ${c[1] === "1" ? "it has" : "all have"} since been fixed or dismissed.`;
    return r.endsWith(".") ? r : `${r}.`;
  });
}

export function describe(e: Ev): string {
  const d = e.detail as Record<string, string | number | string[]>;
  switch (e.action) {
    case "review_run": return `ran the review on version ${d.version} (${d.mode === "ai" ? "code and AI checks" : "code checks"})`;
    case "fix_accepted": return `accepted the fix for ${d.rule}: "${d.from}" became "${d.to}"`;
    case "fix_undone": {
      const fx = (e.detail.fixes as { rule: string; from: string; to: string }[] | undefined) ?? [];
      return `undid ${fx.length === 1 ? `the fix for ${fx[0].rule}: "${fx[0].from}" is back` : `${fx.length} fixes accepted in one step`} (version ${d.version} restores the text of version ${d.restored_version})`;
    }
    case "finding_dismissed": return `dismissed ${d.rule} ("${d.quote}"). Reason: ${d.reason}`;
    case "finding_reopened": return `reopened ${d.rule}`;
    case "text_edited": return `edited the text (version ${d.version})`;
    case "submitted": return `submitted version ${d.version}. Routed to ${d.routed_to === "compliance_review" ? "the compliance reviewer" : "the brand reviewer"} (${d.risk} risk)`;
    case "approved": {
      const by = e.detail.approvers as { name: string; role: string }[] | undefined;
      return `approved version ${d.version} against Brand Kit v${d.kit_version}${by && by.length > 1 ? ` (brand sign-off, after ${by[0].name}'s compliance sign-off)` : ""}`;
    }
    case "approved_partial": return `approved version ${d.version} for compliance against Brand Kit v${d.kit_version}. Waiting for brand sign-off`;
    case "exception_lapsed": return `found that the approved exception for ${d.rule} ("${d.quote}") ended on ${d.until}, so the finding is open again`;
    case "approval_blocked_exception_lapsed": return `could not approve: an approved exception had lapsed (${(d.rules as string[]).join(", ")})`;
    case "approval_blocked_kit_changed": return `could not approve: the Brand Kit changed and the re-check found ${(d.new_findings as string[]).join(", ")}`;
    case "changes_requested": return `requested changes: ${d.comment}`;
    case "comment": return `commented: ${d.comment}`;
    case "images_updated": return `updated the images (version ${d.version}) and re-ran the checks`;
    case "assets_updated": return "updated the campaign documents and re-ran the checks";
    case "reapproval_needed": return `sent it back for re-approval after a Brand Kit change: ${d.change}${d.findings ? ` (${d.findings} new finding${d.findings === 1 ? "" : "s"})` : ""}`;
    case "share_created": return "created a read-only share link for the approval record";
    case "share_revoked": return "revoked a read-only share link";
    case "assets_saved": return "updated the campaign documents";
    case "invite_created": return "made a join link so a teammate can work on this workspace (valid 7 days)";
    case "invite_revoked": return "revoked a join link";
    case "invite_accepted": return `joined the workspace through a join link${d.invited_by ? ` from ${d.invited_by}` : ""}`;
    default: return e.action.replace(/_/g, " ");
  }
}
