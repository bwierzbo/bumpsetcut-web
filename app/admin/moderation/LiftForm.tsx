"use client";

import { useActionState } from "react";
import { liftAction, liftEmailBan } from "./actions";

export function LiftForm({ id, what }: { id: string; what: string }) {
  const [problem, act, busy] = useActionState(liftAction, null);
  return (
    <form action={act}>
      <input type="hidden" name="id" value={id} />
      <button
        disabled={busy}
        onClick={(e) => {
          if (!confirm(`Take back the ${what}?`)) e.preventDefault();
        }}
        className="min-h-11 rounded-lg border border-border bg-white px-4 text-sm font-semibold text-foreground transition hover:bg-background disabled:opacity-50"
      >
        Take back
      </button>
      {problem && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {problem}
        </p>
      )}
    </form>
  );
}

/** For an appeal from someone who deleted the banned account. */
export function LiftEmailForm() {
  const [answer, act, busy] = useActionState(liftEmailBan, null);
  return (
    <details className="mt-3 text-sm text-foreground-muted">
      <summary className="min-h-11 cursor-pointer py-3">Take back a ban after the account was deleted</summary>
      <form action={act} className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 basis-60 font-medium text-foreground">
          Email address they appeal from
          <input
            type="email"
            name="email"
            required
            autoComplete="off"
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base text-foreground outline-none focus:border-primary"
          />
        </label>
        <button
          disabled={busy}
          className="min-h-11 rounded-lg border border-border bg-white px-4 font-semibold text-foreground transition hover:bg-background disabled:opacity-50"
        >
          Take back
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
