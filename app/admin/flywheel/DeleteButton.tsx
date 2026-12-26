"use client";

import { startTransition, useActionState, useState } from "react";
import { ConfirmDialog } from "../ConfirmDialog";
import { useDone } from "../Done";
import { deleteContribution } from "./actions";
import { QUIET } from "../styles";

export function DeleteButton({ id, what }: { id: string; what: string }) {
  const done = useDone();
  const [asking, setAsking] = useState(false);
  const [problem, act, busy] = useActionState(async (before: string | null, form: FormData) => {
    const wrong = await deleteContribution(before, form);
    if (!wrong) done(`Deleted ${what}.`);
    return wrong;
  }, null);

  return (
    <>
      <button type="button" disabled={busy} onClick={() => setAsking(true)} aria-label={`Delete ${what}`} className={QUIET}>
        {busy ? "Deleting" : "Delete"}
      </button>
      {problem && (
        <p role="alert" className="basis-full text-sm text-red-700">
          {problem}
        </p>
      )}
      {asking && (
        <ConfirmDialog
          title={`Delete ${what}?`}
          action="Delete for good"
          onClose={() => setAsking(false)}
          onConfirm={() => {
            const form = new FormData();
            form.set("id", id);
            startTransition(() => act(form));
          }}
        >
          <p className="mt-3 text-sm text-foreground-muted">
            This can&apos;t be undone. Download them first if you still need them for training.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
