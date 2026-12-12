import { exceptionLapsed, parseException } from "@/lib/approval";
import { todayIso } from "./helpers";

/** "Approved exception until 31 Dec 2026", "Approved exception, no end date", or that it lapsed. */
export function ExceptionNote({ reason, by, open }: { reason?: string | null; by?: string | null; open?: boolean }) {
  const ex = parseException(reason);
  if (!ex) return null;
  const lapsed = exceptionLapsed(reason, todayIso());
  return (
    <span className={`inline-flex flex-wrap items-center gap-1.5 rounded-md border px-2 py-1 text-xs ${lapsed ? "border-crit/40 bg-crit-soft" : "border-brand/30 bg-brand-soft"}`}>
      <b>{open || lapsed ? "Exception lapsed" : "Approved exception"}</b>
      <span>{ex.until ? `${lapsed ? "ended" : "valid until"} ${ex.until}` : "no end date"}{by && !open ? ` · granted by ${by}` : ""}</span>
      {open && <span>The finding is open again: resolve it before approval.</span>}
    </span>
  );
}
