"use client";

import { startTransition, useActionState, useState } from "react";
import { closeReport } from "./actions";

const FIELD =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-primary";
const BUTTON = "min-h-11 rounded-lg px-4 text-sm font-semibold transition disabled:opacity-50";
const PLAIN = `${BUTTON} border border-border bg-white text-foreground hover:bg-background`;

export function ReportForm({
  id,
  kind,
  person,
  reasons,
  accountActions,
  suggested,
  canRemove,
  canAct,
}: {
  id: string;
  kind: string;
  person: string;
  reasons: Record<string, string>;
  accountActions: Record<string, string>;
  suggested: string;
  canRemove: boolean;
  canAct: boolean;
}) {
  const [problem, act, busy] = useActionState(closeReport, null);
  // Sent from this state, not as a form: React empties a form after its action,
  // and a refused decision must not quietly become a milder one.
  const [chosen, setAccount] = useState("");
  const [reason, setReason] = useState(suggested);
  const [note, setNote] = useState("");
  // Banned from another report meanwhile: the menu is gone, and so is the choice.
  const account = canAct ? chosen : "";
  const decision = accountActions[account];
  const thing = kind.toLowerCase();
  const close = (outcome: "dismissed" | "reviewed" | "removed") => () => {
    const parts = [
      outcome === "removed" && `Delete this ${thing} for everyone? It can't be undone.`,
      decision && `${decision}: ${person}. They are told the reason: ${reasons[reason]}.`,
    ].filter(Boolean);
    if (parts.length > 0 && !confirm(parts.join("\n\n"))) return;
    const form = new FormData();
    for (const [key, value] of Object.entries({ id, outcome, account, reason, note })) form.set(key, value);
    startTransition(() => act(form));
  };

  return (
    <div className="mt-5 space-y-3 border-t border-border pt-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {canAct && (
          <label className="text-sm font-medium text-foreground">
            Their account
            <select value={account} onChange={(e) => setAccount(e.target.value)} className={`mt-1 ${FIELD}`}>
              <option value="">Nothing more</option>
              {Object.entries(accountActions).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        {(canRemove || canAct) && (
          <label className="text-sm font-medium text-foreground">
            Reason (they see it)
            <select value={reason} onChange={(e) => setReason(e.target.value)} className={`mt-1 ${FIELD}`}>
              {Object.entries(reasons).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="text-sm font-medium text-foreground sm:col-span-2">
          Note (only moderators see it)
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} className={`mt-1 ${FIELD}`} />
        </label>
      </div>
      {problem && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {problem}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {!decision && (
          <button onClick={close("dismissed")} disabled={busy} className={PLAIN}>
            No violation
          </button>
        )}
        <button onClick={close("reviewed")} disabled={busy} className={PLAIN}>
          {decision ? `${decision}${canRemove ? `, keep the ${thing}` : ""}` : "Handled another way"}
        </button>
        {canRemove && (
          <button
            onClick={close("removed")}
            disabled={busy}
            className={`${BUTTON} bg-red-600 text-white hover:bg-red-700`}
          >
            {decision ? `${decision} and delete the ${thing}` : `Delete ${thing}`}
          </button>
        )}
      </div>
    </div>
  );
}
