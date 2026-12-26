"use client";

import { useActionState } from "react";
import { liftAction } from "./actions";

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
