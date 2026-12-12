import type { Ref } from "react";
import { Button } from "@/components/ui";
import { SHORTCUTS } from "./helpers";

/** The keyboard help for the findings list, opened with "?". */
export function ShortcutsDialog({ ref }: { ref: Ref<HTMLDialogElement> }) {
  return (
    <dialog ref={ref} aria-labelledby="kbd-title" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-md border border-line bg-white p-4 text-sm text-ink backdrop:bg-ink/30">
      <h2 id="kbd-title">Keyboard shortcuts</h2>
      <p className="mt-1 text-xs text-muted">On the findings list. Ignored while you type in a box, or with Ctrl, Alt or Cmd held.</p>
      <dl className="mt-3 grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5">
        {SHORTCUTS.flatMap(([k, what]) => [
          <dt key={`${k}-k`}><kbd className="rounded border border-line bg-mist px-1.5 py-0.5 font-mono text-xs">{k}</kbd></dt>,
          <dd key={`${k}-d`}>{what}</dd>,
        ])}
      </dl>
      <form method="dialog" className="mt-4 flex justify-end"><Button type="submit">Close</Button></form>
    </dialog>
  );
}
