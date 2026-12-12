import { fmtDate } from "@/lib/client";
import { wordDiff } from "@/lib/diff";
import type { Data } from "./types";

/** Every saved version, newest first, with a word-level diff against the one before it. */
export function VersionHistory({ versions, findings, events }: Pick<Data, "versions" | "findings" | "events">) {
  return (
    <details className="mt-3 text-sm"><summary className="cursor-pointer select-none text-muted hover:text-ink">Version history ({versions.length})</summary>
      <ol className="mt-2 space-y-2">{versions.map((v, i) => {
        const prev = versions[i + 1];
        const diff = prev ? wordDiff(prev.text, v.text) : null;
        const wc = (t: "add" | "del") => (diff ?? []).filter((p) => p.t === t).reduce((n, p) => n + (p.s.trim() ? p.s.trim().split(/\s+/).length : 0), 0);
        const raised = findings.filter((f) => f.draft_version === v.version);
        const fixedHere = events.filter((e) => e.action === "fix_accepted" && Number(e.detail.version) === v.version).length;
        return (
          <li key={v.version} className="rounded-md border border-line p-2">
            <div className="text-xs text-muted">v{v.version} · {v.note} · {fmtDate(v.at)}</div>
            <div className="mt-0.5 text-xs text-muted">
              {diff ? (wc("add") || wc("del") ? `${wc("add")} word${wc("add") === 1 ? "" : "s"} added, ${wc("del")} removed` : "Text unchanged (images, documents or a re-check)") : `First version, ${v.text.trim().split(/\s+/).length} words`}
              {raised.length ? ` · ${raised.length} finding${raised.length === 1 ? "" : "s"} first raised on it` : ""}
              {fixedHere ? ` · made by accepting ${fixedHere} fix${fixedHere === 1 ? "" : "es"}` : ""}
            </div>
            <div className="mt-1 whitespace-pre-wrap leading-relaxed">{diff ? diff.map((p, k) => p.t === "same" ? <span key={k}>{p.s}</span> : p.t === "add" ? <ins key={k} className="bg-brand-soft no-underline">{p.s}</ins> : <del key={k} className="text-crit/80">{p.s}</del>) : v.text}</div>
          </li>
        );
      })}</ol>
    </details>
  );
}
