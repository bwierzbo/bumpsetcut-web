import type { Metadata } from "next";
import { AdminHeader } from "../AdminHeader";
import { ReportForm } from "./ReportForm";
import { closedReports, KINDS, openCases, REPORT_REASONS, REVIEW_HOURS, type Case, type Report } from "@/lib/reports";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Reports", robots: { index: false, follow: false } };

const OUTCOMES: Record<string, string> = {
  dismissed: "No violation",
  reviewed: "Handled another way",
  action_taken: "Deleted",
};

function name(person: { username: string } | null) {
  return person ? `@${person.username}` : "a deleted account";
}

function hoursSince(date: string, now: number) {
  return Math.floor((now - new Date(date).getTime()) / 3_600_000);
}

function waited(hours: number) {
  if (hours < 1) return "less than an hour";
  if (hours < 48) return `${hours} hour${hours === 1 ? "" : "s"}`;
  return `${Math.floor(hours / 24)} days`;
}

function CaseCard({ item, now }: { item: Case; now: number }) {
  const { first, reports } = item;
  const content = first.case?.content;
  const kind = KINDS[first.reported_type] ?? first.reported_type;
  const hours = hoursSince(reports[0].created_at, now);
  const late = hours >= REVIEW_HOURS;

  return (
    <li className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {item.urgent && <span className="rounded-full bg-red-600 px-2.5 py-0.5 font-semibold text-white">Urgent</span>}
        <span className="font-semibold text-foreground">
          {kind} by {name(first.reported)}
        </span>
        <span className={late ? "font-semibold text-red-700" : "text-foreground-muted"}>
          waiting {waited(hours)}
          {late && `, over the ${REVIEW_HOURS} hours we promise`}
        </span>
      </div>
      {item.earlierRemovals > 0 && (
        <p className="mt-1 text-sm text-foreground-muted">
          We deleted something of theirs {item.earlierRemovals === 1 ? "once" : `${item.earlierRemovals} times`} before.
        </p>
      )}

      <div className="mt-4 space-y-3 rounded-xl bg-background p-4">
        {!item.exists && <p className="text-sm font-semibold text-foreground">Already deleted by its owner.</p>}
        {!content && <p className="text-sm text-foreground-muted">There is no copy of what was reported.</p>}
        {content?.text && <p className="whitespace-pre-wrap break-words text-foreground">{content.text}</p>}
        {content?.team && <p className="break-words text-sm text-foreground-muted">Team: {content.team}</p>}
        {content?.location && <p className="break-words text-sm text-foreground-muted">Location: {content.location}</p>}
        {content?.poll && (
          <p className="break-words text-sm text-foreground">
            Poll: {content.poll.question} ({(content.poll.options ?? []).join(" / ")})
          </p>
        )}
        {content && !content.text && item.media.length === 0 && (
          <p className="text-sm text-foreground-muted">No text or video.</p>
        )}
        {(item.exists ? item.media : []).map((url) =>
          first.reported_type === "user_profile" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={url} src={url} alt="Profile picture" className="h-24 w-24 rounded-full object-cover" />
          ) : (
            <video key={url} src={url} controls playsInline preload="metadata" className="max-h-96 w-full rounded-lg bg-ink" />
          )
        )}
      </div>

      <ul className="mt-4 space-y-2 text-sm">
        {reports.map((report) => (
          <li key={report.id} className="break-words text-foreground">
            <span className="font-semibold">{REPORT_REASONS[report.report_type] ?? report.report_type}</span>
            <span className="text-foreground-muted"> from {name(report.reporter)}</span>
            {report.description && <span className="block whitespace-pre-wrap">“{report.description}”</span>}
          </li>
        ))}
      </ul>

      <ReportForm
        id={first.id}
        kind={kind}
        reasons={REPORT_REASONS}
        suggested={first.report_type}
        canRemove={item.exists && first.reported_type !== "user_profile"}
      />
    </li>
  );
}

function ClosedRow({ report }: { report: Report }) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-3 text-sm">
      <span className="min-w-0 break-words text-foreground">
        <span className="font-semibold">{OUTCOMES[report.status] ?? report.status}</span>: {KINDS[report.reported_type] ?? report.reported_type} by{" "}
        {name(report.reported)}
        {report.case?.content?.text && <span className="text-foreground-muted"> “{report.case.content.text.slice(0, 80)}”</span>}
        {report.case?.note && <span className="block text-foreground-muted">Note: {report.case.note}</span>}
      </span>
      {report.reviewed_at && (
        <time dateTime={report.reviewed_at} className="text-foreground-muted">
          {new Date(report.reviewed_at).toLocaleDateString("en-US", { timeZone: "America/Denver", dateStyle: "medium" })}
        </time>
      )}
    </li>
  );
}

export default async function ModerationPage() {
  // A failed read shows Next's error page, never an empty list.
  const [{ cases, total }, closed] = await Promise.all([openCases(), closedReports()]);
  const shown = cases.reduce((n, item) => n + item.reports.length, 0);
  // eslint-disable-next-line react-hooks/purity -- rendered per request on the server
  const now = Date.now();

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <AdminHeader current="/admin/moderation" />
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Reports</h1>
        <p className="mt-1 text-sm text-foreground-muted">
          {total === 0 ? "Nothing is waiting." : `${total} open report${total === 1 ? "" : "s"}.`}
          {shown < total && ` ${shown} are shown: the urgent ones, then the longest waiting.`}
        </p>
        {cases.length > 0 && (
          <p className="mt-4 rounded-xl border border-border bg-white p-4 text-sm text-foreground">
            <strong>If something looks illegal</strong>, such as sexual content involving a minor or a real threat, don&apos;t
            delete or download it. Report it to the authorities first: deleting destroys the evidence.
          </p>
        )}
        <ul className="mt-6 space-y-5">
          {cases.map((item) => (
            <CaseCard key={item.first.id} item={item} now={now} />
          ))}
        </ul>

        {closed.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-lg font-bold text-foreground">Closed</h2>
            <ul className="divide-y divide-border rounded-2xl border border-border bg-white">
              {closed.map((report) => (
                <ClosedRow key={report.id} report={report} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
