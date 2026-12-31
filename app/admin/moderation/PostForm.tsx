"use client";

import { startTransition, useActionState, useState } from "react";
import { decidePost } from "./actions";
import { ConfirmDialog } from "../ConfirmDialog";
import { useDone } from "../Done";
import { BUTTON, QUIET } from "../styles";

/** Approve or delete one waiting post. */
export function PostForm({
  id,
  person,
  canApprove,
  reasons,
  seenReasons,
}: {
  id: string;
  person: string;
  canApprove: boolean;
  /** What a moderator chooses from, and what the person reads for it. */
  reasons: Record<string, string>;
  seenReasons: Record<string, string>;
}) {
  const done = useDone();
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("inappropriate_content");
  const [problem, act, busy] = useActionState(async (before: string | null, form: FormData) => {
    const wrong = await decidePost(before, form);
    if (!wrong) done(form.get("approve") ? `${person}'s post is up.` : `Deleted ${person}'s post.`);
    return wrong;
  }, null);

  const decide = (approve: boolean) => {
    const form = new FormData();
    form.set("id", id);
    if (approve) form.set("approve", "yes");
    else form.set("reason", reason);
    startTransition(() => act(form));
  };

  return (
    <div className="grid gap-2">
      {problem && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">
          {problem}
        </p>
      )}
      {canApprove && (
        <button
          type="button"
          disabled={busy}
          onClick={() => decide(true)}
          className={`${BUTTON} w-full bg-secondary text-white hover:bg-secondary-light`}
        >
          {busy ? "Saving" : "Approve"}
        </button>
      )}
      <button type="button" disabled={busy} onClick={() => setAsking(true)} className={`${QUIET} w-full`}>
        Delete…
      </button>
      {asking && (
        <ConfirmDialog title={`Delete ${person}'s post?`} action="Delete post" onClose={() => setAsking(false)} onConfirm={() => decide(false)}>
          <label className="mt-4 block text-sm font-semibold text-foreground">
            Rule it broke
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-white px-3 py-2.5 text-base font-normal text-foreground outline-none focus:border-primary"
            >
              {Object.entries(reasons).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-4 text-sm text-foreground-muted">
            They read “We deleted your post. Reason: {seenReasons[reason]}” the next time they open the app. It can&apos;t be undone.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}
