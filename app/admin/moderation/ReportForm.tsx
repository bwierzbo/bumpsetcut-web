"use client";

import { useActionState } from "react";
import { closeReport } from "./actions";

const FIELD =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-primary";
const BUTTON = "min-h-11 rounded-lg px-4 text-sm font-semibold transition disabled:opacity-50";

export function ReportForm({
  id,
  kind,
  reasons,
  suggested,
  canRemove,
}: {
  id: string;
  kind: string;
  reasons: Record<string, string>;
  suggested: string;
  canRemove: boolean;
}) {
  const [problem, act, busy] = useActionState(closeReport, null);
  // Set here: a submit button's own name and value do not reach the action.
  const close = (outcome: string) => (form: FormData) => {
    form.set("outcome", outcome);
    act(form);
  };

  return (
    <form className="mt-5 space-y-3 border-t border-border pt-5">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 sm:grid-cols-2">
        {canRemove && (
          <label className="text-sm font-medium text-foreground">
            Reason for removing
            <select name="reason" defaultValue={suggested} className={`mt-1 ${FIELD}`}>
              {Object.entries(reasons).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="text-sm font-medium text-foreground">
          Note (only moderators see it)
          <input name="note" maxLength={1000} className={`mt-1 ${FIELD}`} />
        </label>
      </div>
      {problem && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {problem}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button formAction={close("dismissed")} disabled={busy} className={`${BUTTON} border border-border bg-white text-foreground hover:bg-background`}>
          No violation
        </button>
        <button formAction={close("reviewed")} disabled={busy} className={`${BUTTON} border border-border bg-white text-foreground hover:bg-background`}>
          Handled another way
        </button>
        {canRemove && (
          <button
            formAction={close("removed")}
            disabled={busy}
            onClick={(e) => {
              if (!confirm(`Delete this ${kind.toLowerCase()} for everyone? It can't be undone.`)) e.preventDefault();
            }}
            className={`${BUTTON} bg-red-600 text-white hover:bg-red-700`}
          >
            Delete {kind.toLowerCase()}
          </button>
        )}
      </div>
    </form>
  );
}
