"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { decidePost } from "./actions";
import { ConfirmDialog } from "../ConfirmDialog";
import { useDone } from "../Done";
import { BUTTON, QUIET } from "../styles";

type ClipState = "loading" | "ready" | "broken";
const ClipsOfPost = createContext<{ states: ClipState[]; incomplete: boolean; report: (index: number, state: ClipState) => void }>({
  states: [],
  incomplete: true,
  report: () => {},
});

/** Knows whether every clip of a post can be watched here: only then can it be approved. */
export function PostClips({ count, incomplete, children }: { count: number; incomplete: boolean; children: ReactNode }) {
  const [states, setStates] = useState<ClipState[]>(() => Array(count).fill("loading"));
  const report = (index: number, state: ClipState) =>
    setStates((before) => (before[index] === state ? before : before.map((old, at) => (at === index ? state : old))));
  return <ClipsOfPost value={{ states, incomplete, report }}>{children}</ClipsOfPost>;
}

export function WatchedClips({ media }: { media: string[] }) {
  const { report } = useContext(ClipsOfPost);
  return (
    <div className={`grid gap-1 bg-ink ${media.length > 1 ? "grid-cols-2" : ""}`}>
      {media.map((url, index) => (
        <WatchedClip key={index} url={url} report={(state) => report(index, state)} />
      ))}
    </div>
  );
}

function WatchedClip({ url, report }: { url: string; report: (state: ClipState) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  // A sound track alone has no picture to judge.
  const look = () => {
    const now = video.current;
    if (now?.error) report("broken");
    else if (now && now.readyState >= HTMLMediaElement.HAVE_METADATA) report(now.videoWidth > 0 ? "ready" : "broken");
  };
  // It may have loaded, or failed, before the page was listening.
  useEffect(look);
  return (
    <video
      ref={video}
      src={url}
      controls
      playsInline
      preload="metadata"
      onLoadedMetadata={look}
      onError={look}
      className="max-h-112 w-full object-contain"
    />
  );
}

/** Approve or delete one waiting post. */
export function PostForm({
  id,
  person,
  reasons,
  seenReasons,
}: {
  id: string;
  person: string;
  /** What a moderator chooses from, and what the person reads for it. */
  reasons: Record<string, string>;
  seenReasons: Record<string, string>;
}) {
  const done = useDone();
  const { states, incomplete } = useContext(ClipsOfPost);
  const isBroken = incomplete || states.includes("broken");
  const isReady = !isBroken && states.every((state) => state === "ready");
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
      {isBroken ? (
        <p className="text-sm text-red-700">
          Not all of its video can be played here, so it can&apos;t be approved. Reload the page to try again.
        </p>
      ) : (
        <button
          type="button"
          disabled={busy || !isReady}
          onClick={() => decide(true)}
          className={`${BUTTON} w-full bg-secondary text-white hover:bg-secondary-light`}
        >
          {busy ? "Saving" : isReady ? "Approve" : "Loading the video"}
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
