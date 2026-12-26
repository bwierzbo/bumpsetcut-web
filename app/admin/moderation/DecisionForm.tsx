"use client";

import { startTransition, useActionState, useState, type ReactNode } from "react";
import { closeReport } from "./actions";
import { ConfirmDialog } from "../ConfirmDialog";
import { useDone } from "../Done";
import { BUTTON, DANGER, QUIET } from "../styles";

const FIELD =
  "mt-1.5 w-full rounded-lg border border-border bg-white px-3 py-2.5 text-base text-foreground outline-none focus:border-primary";
const LENGTHS = { suspend1: 1, suspend7: 7, suspend30: 30 } as const;
type Length = keyof typeof LENGTHS;
type Account = "" | "warning" | "suspend" | "ban";
type Outcome = "dismissed" | "reviewed" | "removed";

const days = (length: Length) => `${LENGTHS[length]} day${LENGTHS[length] === 1 ? "" : "s"}`;

/** What the app shows the person: AccountNoticeView in the app repo. */
function notices(thing: string, remove: boolean, account: Account, length: Length) {
  const list: { title: string; text: string }[] = [];
  if (remove)
    list.push({ title: `We deleted your ${thing}`, text: "It broke our Community Guidelines, and it can't be restored." });
  if (account === "warning")
    list.push({
      title: "This is a warning",
      text: "This broke our Community Guidelines. If it happens again, we may suspend your account.",
    });
  if (account === "suspend")
    list.push({
      title: "Your account is suspended",
      text: `For ${days(length)}, you can't post, comment, like, vote, follow, send messages or edit your profile.`,
    });
  if (account === "ban")
    list.push({
      title: "Your account is banned",
      text: "Nobody else can see your profile or posts, and you can't post, comment, like, vote, follow or send messages.",
    });
  return list;
}

function Choice({
  name,
  checked,
  onChoose,
  title,
  children,
}: {
  name: string;
  checked: boolean;
  onChoose: () => void;
  title: string;
  children?: ReactNode;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 px-3.5 py-3 text-sm transition-colors hover:bg-background has-checked:bg-primary/8 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-primary">
      <input type="radio" name={name} checked={checked} onChange={onChoose} className="mt-0.5 size-4 shrink-0 accent-primary-dark outline-none" />
      <span>
        <span className="block font-semibold text-foreground">{title}</span>
        {children && <span className="block text-foreground-muted">{children}</span>}
      </span>
    </label>
  );
}

const GROUP = "mt-1.5 divide-y divide-border overflow-hidden rounded-lg border border-border bg-white";

export function DecisionForm({
  id,
  thing,
  person,
  reasons,
  seenReasons,
  suggested,
  canRemove,
  canAct,
}: {
  id: string;
  thing: string;
  person: string;
  /** What a moderator chooses from, and what the person reads for it. */
  reasons: Record<string, string>;
  seenReasons: Record<string, string>;
  suggested: string;
  canRemove: boolean;
  canAct: boolean;
}) {
  const done = useDone();
  // Sent from this state, not as a form: React empties a form after its action,
  // and a refused decision must not quietly become a milder one.
  const [wantsRemoval, setRemoval] = useState(false);
  const [chosen, setAccount] = useState<Account>("");
  const [length, setLength] = useState<Length>("suspend7");
  const [reason, setReason] = useState(suggested);
  const [note, setNote] = useState("");
  const [asking, setAsking] = useState(false);
  const [missing, setMissing] = useState(false);
  // Deleted by its owner or banned from another report meanwhile: the choice is
  // gone from the page, and so is what was chosen.
  const remove = canRemove && wantsRemoval;
  const account = canAct ? chosen : "";
  const acts = remove || account !== "";

  const toAccount = { "": "", warning: `warn ${person}`, suspend: `suspend ${person} for ${days(length)}`, ban: `ban ${person}` }[account];
  const sentence = [remove && `delete the ${thing}`, toAccount].filter(Boolean).join(" and ");
  const capital = (text: string) => text && text[0].toUpperCase() + text.slice(1);
  const label = capital(sentence);
  const accountDone = {
    "": "",
    warning: `warned ${person}`,
    suspend: `suspended ${person} for ${days(length)}`,
    ban: `banned ${person}`,
  }[account];
  const finished = capital([remove && `deleted the ${thing}`, accountDone].filter(Boolean).join(" and ")) || "Report closed";

  const [problem, act, busy] = useActionState(async (before: string | null, form: FormData) => {
    const wrong = await closeReport(before, form);
    if (!wrong) done(`${finished}.`);
    return wrong;
  }, null);

  const close = (outcome: Outcome) => {
    const form = new FormData();
    const fields = { id, outcome, account: account === "suspend" ? length : account, reason, note };
    for (const [key, value] of Object.entries(fields)) form.set(key, value);
    startTransition(() => act(form));
  };

  return (
    <div className="space-y-5">
      {canRemove && (
        <fieldset>
          <legend className="text-sm font-semibold text-foreground">The {thing}</legend>
          <div className={`${GROUP} grid grid-cols-2 divide-x divide-y-0`}>
            <Choice name={`content-${id}`} checked={!remove} onChoose={() => setRemoval(false)} title="Keep" />
            <Choice name={`content-${id}`} checked={remove} onChoose={() => setRemoval(true)} title="Delete" />
          </div>
        </fieldset>
      )}

      {canAct && (
        <fieldset>
          <legend className="text-sm font-semibold text-foreground">Their account</legend>
          <div className={GROUP}>
            <Choice name={`account-${id}`} checked={account === ""} onChoose={() => setAccount("")} title="Leave it alone" />
            <Choice name={`account-${id}`} checked={account === "warning"} onChoose={() => setAccount("warning")} title="Warn">
              They can still use everything.
            </Choice>
            <div>
              <Choice name={`account-${id}`} checked={account === "suspend"} onChoose={() => setAccount("suspend")} title="Suspend">
                They can look, but not post or write.
              </Choice>
              {account === "suspend" && (
                <div role="group" aria-label="How long" className="flex gap-2 bg-primary/8 pb-3 pl-10.5 pr-3.5">
                  {(Object.keys(LENGTHS) as Length[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={key === length}
                      onClick={() => setLength(key)}
                      className={`min-h-11 flex-1 rounded-lg border text-sm font-semibold transition-colors ${
                        key === length
                          ? "border-secondary bg-secondary text-white"
                          : "border-border bg-white text-foreground hover:border-foreground-muted"
                      }`}
                    >
                      {days(key)}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Choice name={`account-${id}`} checked={account === "ban"} onChoose={() => setAccount("ban")} title="Ban">
              Hidden from everyone, until you take it back.
            </Choice>
          </div>
        </fieldset>
      )}

      {acts && (
        <label className="block text-sm font-semibold text-foreground">
          Rule they broke
          <select
            value={reason}
            aria-invalid={missing && !reason}
            onChange={(e) => setReason(e.target.value)}
            className={`${FIELD} font-normal aria-invalid:border-red-700`}
          >
            <option value="" disabled>
              Choose a rule
            </option>
            {Object.entries(reasons).map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
          {missing && !reason && <span className="mt-1.5 block font-normal text-red-700">Choose a rule. They are told which one.</span>}
        </label>
      )}

      <label className="block text-sm font-semibold text-foreground">
        Private note
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={1000}
          placeholder="Only you see this"
          className={`${FIELD} font-normal placeholder:text-foreground-muted`}
        />
      </label>

      {problem && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">
          {problem}
        </p>
      )}

      {acts ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => (reason ? setAsking(true) : setMissing(true))}
          className={`${DANGER} w-full py-2.5`}
        >
          {busy ? "Saving" : label}
        </button>
      ) : (
        <div className="grid gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => close("dismissed")}
            className={`${BUTTON} w-full bg-secondary text-white hover:bg-secondary-light`}
          >
            {busy ? "Saving" : "Close: no rule was broken"}
          </button>
          <button type="button" disabled={busy} onClick={() => close("reviewed")} className={`${QUIET} w-full`}>
            Close: handled another way
          </button>
        </div>
      )}

      {asking && (
        <ConfirmDialog
          title={`${label}?`}
          action={label}
          onClose={() => setAsking(false)}
          onConfirm={() => close(remove ? "removed" : "reviewed")}
        >
          <p className="mt-3 text-sm text-foreground-muted">They see this the next time they open the app:</p>
          <div className="mt-2 space-y-4 rounded-xl bg-background p-4">
            {notices(thing, remove, account, length).map((notice) => (
              <div key={notice.title} className="text-sm">
                <p className="text-base font-bold text-foreground">{notice.title}</p>
                <p className="mt-1 font-semibold text-foreground">Reason: {seenReasons[reason]}</p>
                <p className="mt-1 text-foreground-muted">{notice.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-foreground-muted">
            {remove
              ? `Deleting the ${thing} can't be undone.${account ? " The decision about the account can be taken back." : ""}`
              : "You can take this back later."}{" "}
            They are never told who reported them.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}
