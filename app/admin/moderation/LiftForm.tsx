"use client";

import { startTransition, useActionState, useState } from "react";
import { liftAction, liftEmailBan } from "./actions";
import { ConfirmDialog } from "../ConfirmDialog";
import { useDone } from "../Done";
import { QUIET } from "../styles";

export function LiftForm({ id, what, effect }: { id: string; what: string; effect: string }) {
  const done = useDone();
  const [asking, setAsking] = useState(false);
  const [problem, act, busy] = useActionState(async (before: string | null, form: FormData) => {
    const wrong = await liftAction(before, form);
    if (!wrong) done(`Taken back: ${what}.`);
    return wrong;
  }, null);

  return (
    <div>
      <button type="button" disabled={busy} onClick={() => setAsking(true)} aria-label={`Take back the ${what}`} className={QUIET}>
        {busy ? "Saving" : "Take back"}
      </button>
      {problem && (
        <p role="alert" className="mt-1.5 text-sm text-red-700">
          {problem}
        </p>
      )}
      {asking && (
        <ConfirmDialog
          title={`Take back the ${what}?`}
          action="Take back"
          onClose={() => setAsking(false)}
          onConfirm={() => {
            const form = new FormData();
            form.set("id", id);
            startTransition(() => act(form));
          }}
        >
          <p className="mt-3 text-sm text-foreground-muted">{effect}</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

/** For an appeal from someone who deleted the banned account. */
export function LiftEmailForm() {
  const [answer, act, busy] = useActionState(liftEmailBan, null);
  return (
    <details className="mt-6 text-sm text-foreground-muted">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold">Take back a ban after the account was deleted</summary>
      <form action={act} className="flex max-w-xl flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 basis-60 font-semibold text-foreground">
          Email address they appeal from
          <input
            type="email"
            name="email"
            required
            autoComplete="off"
            className="mt-1.5 w-full rounded-lg border border-border bg-white px-3 py-2.5 text-base font-normal text-foreground outline-none focus:border-primary"
          />
        </label>
        <button disabled={busy} className={QUIET}>
          {busy ? "Saving" : "Take back"}
        </button>
      </form>
      {answer && (
        <p role="status" className="mt-2 text-foreground">
          {answer}
        </p>
      )}
    </details>
  );
}
