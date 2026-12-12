import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { approversOf, exceptionsOf } from "@/lib/approval";
import { fmtDate } from "@/lib/client";
import { ROLES, type Role } from "@/lib/types";
import { todayIso } from "./helpers";
import type { Receipt } from "./types";

/** The approval receipt: who approved, against which Brand Kit, and the fingerprint of the approved text. */
export function ReceiptCard({ draftId, title, receipt }: { draftId: string; title: string; receipt: Receipt }) {
  return (
    <Card className="scroll-mt-20 border-brand/40 p-4">
      <div id="receipt" className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2">Approval receipt <span className="stamp" aria-hidden>Approved</span></h2>
        <div className="flex gap-2"><Button onClick={() => {
          const blob = new Blob([JSON.stringify({ product: "Guidewise", draft: title, ...receipt }, null, 2)], { type: "application/json" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `guidewise-receipt-${receipt.id.slice(0, 8)}.json`;
          a.click();
        }}>Download JSON</Button>
        <Link href={`/review/${draftId}/record`} className="rounded-[5px] border border-ink bg-ink px-3 py-1.5 text-[13px] font-medium text-paper">Approval record (PDF)</Link></div>
      </div>
      <dl className="mt-2 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <div><dt className="text-xs text-muted">Approved by</dt><dd>{approversOf(receipt).map((x, i) => (
          <span key={i} className="block">{x.name} ({ROLES[x.role as Role]?.title ?? x.role}) · {fmtDate(x.at)}</span>
        ))}</dd></div>
        <div><dt className="text-xs text-muted">Checked against</dt><dd>Brand Kit v{receipt.kit_version} · draft v{String(receipt.findings_summary.draft_version)}</dd></div>
        <div><dt className="text-xs text-muted">Findings</dt><dd>{String(receipt.findings_summary.total)} raised · {String(receipt.findings_summary.fixed)} fixed · {String(receipt.findings_summary.dismissed)} dismissed with a reason</dd></div>
        <div><dt className="text-xs text-muted">Rules involved</dt><dd>{(receipt.findings_summary.rules as string[]).join(", ") || "None"}</dd></div>
        {exceptionsOf(receipt).length > 0 && (
          <div className="sm:col-span-2"><dt className="text-xs text-muted">Approved exceptions</dt><dd>{exceptionsOf(receipt).map((x, i) => (
            <span key={i} className="block">{x.rule} (&ldquo;{x.quote}&rdquo;) · {x.until ? `valid until ${x.until}${x.until < todayIso() ? " (lapsed)" : ""}` : "no end date"}{x.by ? ` · granted by ${x.by}` : ""}</span>
          ))}</dd></div>
        )}
        <div className="sm:col-span-2"><dt className="text-xs text-muted">Fingerprint of the approved text (SHA-256)</dt><dd className="break-all font-mono text-xs">{receipt.text_hash}</dd></div>
      </dl>
      <p className="mt-2 text-xs text-muted">If the published text differs by one character, its fingerprint will not match this one.</p>
    </Card>
  );
}
