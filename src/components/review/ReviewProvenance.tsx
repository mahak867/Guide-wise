import { Badge } from "@/components/ui";
import type { ReviewStats } from "@/lib/types";
import type { Draft } from "./types";

/** What ran on this draft, and what was skipped and why: a skipped AI stage makes this a partial review. */
export function ReviewProvenance({ draft, stats, findingCount }: { draft: Draft; stats: Partial<ReviewStats>; findingCount: number }) {
  const ai = draft.mode === "ai";
  const why = (e?: string) => (e ? e.replace(/^The AI service did not answer \(?/, "").split(/[|(]/)[0].trim().slice(0, 90) || "the AI service did not answer" : "the AI service did not answer");
  const imgs = stats.images ?? 0, docs = stats.assets ?? 0;
  const rows: [string, boolean | null, string][] = [
    ["Code checks", true, "terms, contacts, students, disclaimers, every figure against the Facts Register"],
    ["AI checks", draft.intent.confidential ? null : ai, draft.intent.confidential ? "skipped: confidential drafts are never sent to AI" : ai ? `${stats.aiCalls ?? 0} calls on the caption${docs || imgs ? ", the documents and the text in each creative" : ""}` : `skipped: ${why(stats.aiError)}. Re-check above to try again`],
    ["Images", imgs ? true : null, imgs ? `${imgs} read in the browser: text (OCR), colours, contrast, logo, alt text` : "none attached"],
    ["AI vision", !imgs || draft.intent.confidential ? null : (stats.visionRead ?? 0) > 0 && !stats.visionError, !imgs ? "no images" : draft.intent.confidential ? "skipped: confidential" : stats.visionError ? `skipped: ${why(stats.visionError)}` : `${stats.visionRead ?? imgs} creative${(stats.visionRead ?? imgs) === 1 ? "" : "s"} read for stylised text and people shown`],
    ["Campaign documents", docs ? true : null, docs ? `${docs} document${docs > 1 ? "s" : ""}, every check` : "none attached"],
    ["Across the campaign", docs || imgs ? true : null, docs || imgs ? "prices, figures, dates and promo codes compared" : "nothing to compare"],
    ["Verifier", true, "every finding's quote, rule and fact confirmed"],
  ];
  const partial = rows.some(([, ok]) => ok === false);
  return (
    <details className="rounded-md border border-line bg-white p-4 text-sm">
      <summary className="cursor-pointer select-none">
        <span className="font-serif text-[17px] text-ink">How this review was produced</span>
        {partial && <span className="ml-2 align-middle"><Badge tone="major">Partial review</Badge></span>}
        <span className="mt-0.5 block text-xs text-muted">{findingCount} finding{findingCount === 1 ? "" : "s"} raised against Brand Kit v{draft.kit_version}{stats.ms !== undefined ? (stats.ms < 100 ? " in under 0.1s" : ` in ${(stats.ms / 1000).toFixed(1)}s`) : ""}. What was checked and what was skipped.</span>
      </summary>
      <ul className="mt-3 grid gap-x-6 gap-y-1 text-muted sm:grid-cols-2">
        <li><b className="text-ink">{stats.codeFindings ?? 0}</b> finding{stats.codeFindings === 1 ? "" : "s"} from code checks</li>
        <li><b className="text-ink">{stats.aiFindings ?? 0}</b> finding{stats.aiFindings === 1 ? "" : "s"} from AI checks{draft.intent.confidential ? " (off: confidential draft)" : draft.mode !== "ai" ? " (AI off)" : ` (${stats.aiCalls} calls${stats.aiCached ? `, ${stats.aiCached} answered from cache` : ""})`}</li>
        {!!(stats.images || stats.assets) && <li><b className="text-ink">{stats.visualFindings ?? 0}</b> finding{stats.visualFindings === 1 ? "" : "s"} from {[stats.images ? `${stats.images} image${stats.images > 1 ? "s" : ""}` : "", stats.assets ? `${stats.assets} document${stats.assets > 1 ? "s" : ""}` : ""].filter(Boolean).join(" and ")} and the checks across them</li>}
        <li><b className="text-ink">{stats.droppedByVerifier?.length ?? 0}</b> dropped by the verifier (no source, no flag)</li>
        <li><b className="text-ink">{stats.fixesWithdrawn ?? 0}</b> fixes withdrawn after re-testing</li>
        <li><b className="text-ink">{stats.redactions ?? 0}</b> personal details removed before any AI call</li>
      </ul>
      <div className="mt-3 border-t border-line pt-2">
        <h3 className="text-sm font-medium text-ink">What was checked</h3>
        <ul className="mt-1 space-y-0.5 text-muted">
          {rows.map(([name, ok, detail]) => (
            <li key={name}><span aria-hidden className={ok ? "text-brand" : ok === false ? "text-crit" : ""}>{ok ? "✓" : ok === false ? "✗" : "–"}</span> <b className="text-ink">{name}</b> <span className="sr-only">{ok ? "ran" : ok === false ? "skipped" : "not applicable"}</span>· {detail}</li>
          ))}
        </ul>
      </div>
      {!!stats.droppedByVerifier?.length && (
        <div className="mt-2 text-muted"><h3 className="text-sm font-medium text-ink">What the verifier dropped</h3>
          <ul className="mt-1 list-disc pl-5">{stats.droppedByVerifier.map((d, i) => <li key={i}>{d.rule_id}: "{d.quote}" ({d.reason})</li>)}</ul>
        </div>
      )}
    </details>
  );
}
