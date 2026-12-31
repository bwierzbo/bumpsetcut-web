import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { AdminPage, day, Empty } from "../AdminPage";
import { DeleteButton } from "./DeleteButton";
import { BUTTON } from "../styles";
import { requireAdmin } from "@/lib/admin";
import { contributionFiles } from "@/lib/flywheel";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Training clips", robots: { index: false, follow: false } };

const SHOWN = 200;

interface Contribution {
  id: string;
  user_id: string;
  trigger_type: string;
  frame_urls: string[] | null;
  clip_urls: string[] | null;
  flag_events: { trigger: string; reason: string | null }[] | null;
  created_at: string;
}

const TRIGGERS: Record<string, string> = {
  processed: "Processed",
  reported: "Reported",
  user_removed: "Rally removed",
  user_trimmed: "Rally trimmed",
  low_score: "Low score",
  no_rallies: "No rallies found",
  wrong_bounds: "Wrong start or end",
};

function plain(code: string) {
  const text = TRIGGERS[code] ?? code.replace(/_/g, " ");
  return text[0].toUpperCase() + text.slice(1);
}

/** Why the clips were sent, most common first: one video can have dozens of reasons. */
function reasons(row: Contribution): [string, number][] {
  const counts = new Map<string, number>();
  const events = row.flag_events?.length ? row.flag_events : [{ trigger: row.trigger_type, reason: null }];
  for (const event of events) {
    const text = plain(event.reason || event.trigger);
    counts.set(text, (counts.get(text) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}

const files = (count: number) => `${count} file${count === 1 ? "" : "s"}`;

export default async function TrainingClipsPage() {
  await requireAdmin();
  // A failed read shows Next's error page, never an empty list.
  const { data, count, error } = await supabaseAdmin
    .from("flywheel_contributions")
    .select("id, user_id, trigger_type, frame_urls, clip_urls, flag_events, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(SHOWN);
  if (error) throw new Error(`Could not read the training clips: ${error.message}`);
  const rows = data as Contribution[];
  const people = await supabaseAdmin
    .from("profiles")
    .select("id, username")
    .in("id", [...new Set(rows.map((row) => row.user_id))]);
  if (people.error) throw new Error(`Could not read who sent them: ${people.error.message}`);
  const names = new Map(people.data.map((person) => [person.id as string, `@${person.username}`]));
  const total = count ?? rows.length;

  return (
    <AdminPage
      current="/admin/flywheel"
      title={total === 0 ? "No training clips" : `${total} video${total === 1 ? "" : "s"} to train on`}
      lead={
        total > 0 && (
          <>
            {files(rows.reduce((n, row) => n + contributionFiles(row).length, 0))} sent from people&apos;s apps. Download a set
            before you delete it.
            {rows.length < total && ` The latest ${rows.length} are shown.`}
          </>
        )
      }
    >
      {rows.length === 0 ? (
        <Empty title="Nothing here yet" text="Clips show here when someone's app sends them after processing a video." />
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-2xl border border-border bg-white">
          {rows.map((row) => {
            const number = contributionFiles(row).length;
            const sender = names.get(row.user_id) ?? "a deleted account";
            return (
              <li
                key={row.id}
                className="grid gap-x-8 gap-y-3 px-5 py-5 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)_auto] lg:items-center"
              >
                <div className="min-w-0">
                  <h2 className="break-words font-semibold text-foreground">{sender}</h2>
                  <p className="text-sm text-foreground-muted">
                    <time dateTime={row.created_at}>{day(row.created_at)}</time>, {number === 0 ? "no files" : files(number)}
                  </p>
                </div>
                <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-foreground">
                  {reasons(row).map(([reason, times]) => (
                    <li key={reason}>
                      {reason}
                      {times > 1 && <span className="ml-1.5 tabular-nums text-foreground-muted">{times} times</span>}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  {number > 0 && (
                    <a
                      href={`/api/flywheel/download/${row.id}`}
                      aria-label={`Download ${files(number)} from ${sender}`}
                      className={`${BUTTON} bg-secondary text-white hover:bg-secondary-light`}
                    >
                      Download
                    </a>
                  )}
                  <DeleteButton id={row.id} what={`${number === 0 ? "the entry" : files(number)} from ${sender}`} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AdminPage>
  );
}
