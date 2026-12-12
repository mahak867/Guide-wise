import { useMemo, type ReactNode } from "react";
import type { Finding } from "@/lib/types";

export function Highlighted({ text, findings, active, onPick }: { text: string; findings: Finding[]; active: string | null; onPick: (id: string) => void }) {
  const parts = useMemo(() => {
    const spans = findings
      .map((f) => ({ f, start: text.indexOf(f.quote) }))
      .filter((s) => s.start >= 0)
      .map((s) => ({ ...s, end: s.start + s.f.quote.length }))
      .sort((a, b) => a.start - b.start || b.end - a.end);
    const out: ReactNode[] = [];
    let pos = 0;
    for (const s of spans) {
      if (s.start < pos) continue; // overlapping finding: shown in the list, not double-marked
      if (s.start > pos) out.push(text.slice(pos, s.start));
      out.push(
        <mark key={s.f.id} data-mark={s.f.id} tabIndex={0} role="button" aria-label={`${s.f.severity} finding: ${s.f.quote}`}
          className={`hl hl-${s.f.severity} ${active === s.f.id ? "hl-active" : ""}`}
          onClick={() => onPick(s.f.id!)} onKeyDown={(e) => e.key === "Enter" && onPick(s.f.id!)}>
          {text.slice(s.start, s.end)}
        </mark>,
      );
      pos = s.end;
    }
    if (pos < text.length) out.push(text.slice(pos));
    return out;
  }, [text, findings, active, onPick]);
  return <p className="proof whitespace-pre-wrap">{parts}</p>;
}
