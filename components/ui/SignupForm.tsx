"use client";

import { useActionState, useId } from "react";
import Link from "next/link";
import { signUp, type SignupState } from "@/app/signup";
import { launchList } from "@/lib/content";
import { cn } from "@/lib/utils";

const START: SignupState = { result: "idle", email: "" };

/** The launch list box, for dark and colored sections. `buttonClass` colors its button. */
export default function SignupForm({ buttonClass, className }: { buttonClass: string; className?: string }) {
  const [state, action, pending] = useActionState(signUp, START);
  const id = useId();
  const done = state.result === "done";
  const error = state.result === "badEmail" || state.result === "failed" ? launchList[state.result] : "";

  return (
    <div className={cn("max-w-xl", className)}>
      {!done && (
        <form
          action={action}
          noValidate
          onSubmit={(event) => {
            // Which platform's link they came by, if any: ?from=instagram
            const from = event.currentTarget.elements.namedItem("from") as HTMLInputElement;
            from.value = new URLSearchParams(window.location.search).get("from") ?? "";
          }}
        >
          <label htmlFor={`${id}-email`} className="block text-lg font-bold text-white">
            {launchList.title}
          </label>
          <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={254}
              placeholder={launchList.placeholder}
              defaultValue={state.email}
              aria-invalid={state.result === "badEmail"}
              aria-describedby={`${id}-message ${id}-note`}
              className="min-h-13 min-w-0 flex-1 rounded-full! border-2 border-transparent bg-white px-5 text-base text-foreground placeholder:text-foreground-muted"
            />
            <button
              type="submit"
              disabled={pending}
              className={cn(
                "min-h-13 cursor-pointer whitespace-nowrap rounded-full! px-7 text-base font-semibold transition-colors duration-200 disabled:cursor-wait disabled:opacity-60",
                buttonClass
              )}
            >
              {launchList.button}
            </button>
          </div>
          <input type="hidden" name="from" defaultValue="" />
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <input name="topic" type="text" tabIndex={-1} autoComplete="off" />
          </div>
        </form>
      )}
      {/* Always on the page, so that screen readers speak what appears in it. */}
      <p
        id={`${id}-message`}
        role="status"
        className={cn(done ? "text-xl font-bold text-white" : error && "mt-2.5 font-semibold text-white")}
      >
        {done ? launchList.done : error}
      </p>
      {!done && (
        <p id={`${id}-note`} className="mt-2.5 text-balance text-sm text-white/80">
          {launchList.note}{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-white">
            Privacy
          </Link>
        </p>
      )}
    </div>
  );
}
