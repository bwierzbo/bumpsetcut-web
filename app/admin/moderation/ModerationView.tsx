import Link from "next/link";
import { AdminPage, day, Empty } from "../AdminPage";
import { DecisionForm } from "./DecisionForm";
import { PostClips, PostForm, WatchedClips } from "./PostForm";
import { LiftEmailForm, LiftForm } from "./LiftForm";
import type { WaitingPost } from "@/lib/posts";
import type { signupCounts } from "@/lib/signups";
import { KINDS, REPORT_REASONS, REVIEW_HOURS, SEEN_REASONS, type Action, type Case, type Report } from "@/lib/reports";

export const VIEWS = ["open", "posts", "decisions", "closed"] as const;
export type View = (typeof VIEWS)[number];

const OUTCOMES: Record<string, string> = {
  dismissed: "No rule broken",
  reviewed: "Handled another way",
  action_taken: "Acted on",
};
const LIFTED: Record<string, string> = {
  warning: "The warning no longer counts against them.",
  account_suspended: "They can post, write and follow again right away.",
  account_banned: "Their profile and posts show again, and they can use the app right away.",
};

/** "7-day suspension", "warning", "deletion" or "ban". */
function what(action: Pick<Action, "action_type" | "created_at" | "expires_at">) {
  if (action.action_type === "account_suspended" && action.expires_at) {
    const days = Math.round((Date.parse(action.expires_at) - Date.parse(action.created_at)) / 86_400_000);
    return `${days}-day suspension`;
  }
  return { content_removed: "deletion", warning: "warning", account_banned: "ban" }[action.action_type] ?? action.action_type;
}

function capital(text: string) {
  return text && text[0].toUpperCase() + text.slice(1);
}

function outcome(report: Report) {
  if (report.actions.length === 0) return OUTCOMES[report.status] ?? report.status;
  return capital(report.actions.map(what).join(" and "));
}

function many(n: number, thing: string) {
  return `${n} ${thing}${n === 1 ? "" : "s"}`;
}

function name(person: { username: string } | null) {
  return person ? `@${person.username}` : "a deleted account";
}

function kindOf(report: Report) {
  return KINDS[report.reported_type] ?? report.reported_type;
}

function hoursSince(date: string, now: number) {
  return (now - Date.parse(date)) / 3_600_000;
}

function span(hours: number) {
  const whole = Math.floor(hours);
  if (whole < 1) return "less than an hour";
  if (whole < 48) return `${whole} hour${whole === 1 ? "" : "s"}`;
  return `${Math.floor(whole / 24)} days`;
}

function timeLeft(hours: number) {
  return hours >= REVIEW_HOURS ? `${capital(span(hours - REVIEW_HOURS))} late` : `${capital(span(REVIEW_HOURS - hours))} left`;
}

/** The day we promise to answer in, as the app draws a game: what has passed
 *  is solid, what is left is hatched. */
function Clock({ hours }: { hours: number }) {
  const late = hours >= REVIEW_HOURS;
  const close = !late && hours >= REVIEW_HOURS * 0.75;
  return (
    <div className="w-full sm:w-52">
      <p className={`timecode text-base ${late ? "text-red-700" : "text-foreground"}`}>{timeLeft(hours)}</p>
      <div className="tape-left mt-1.5 h-2 overflow-hidden rounded-full" aria-hidden>
        <div
          className={`h-full ${late ? "bg-red-700" : close ? "bg-warm" : "bg-primary"}`}
          style={{ width: `${Math.min(100, Math.max(3, (hours / REVIEW_HOURS) * 100))}%` }}
        />
      </div>
    </div>
  );
}

type Signups = Awaited<ReturnType<typeof signupCounts>>;

function LaunchList({ signups }: { signups: Signups }) {
  return (
    <section aria-labelledby="launch-list" className="mt-12 border-t border-border pt-6">
      <h2 id="launch-list" className="font-bold text-foreground">
        Launch list{signups && `: ${many(signups.total, "email")}`}
      </h2>
      {signups ? (
        <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {signups.sources.map(([source, number]) => (
            <div key={source} className="flex gap-1.5">
              <dt className="text-foreground-muted">{source}</dt>
              <dd className="font-semibold tabular-nums text-foreground">{number}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-1 text-sm text-foreground-muted">It could not be read just now. Reload to try again.</p>
      )}
    </section>
  );
}

function Clips({ media }: { media: string[] }) {
  return media.map((url) => (
    <video key={url} src={url} controls playsInline preload="metadata" className="max-h-112 w-full object-contain" />
  ));
}

function Evidence({ item }: { item: Case }) {
  const { first } = item;
  const content = first.case?.content;
  const media = item.exists ? item.media : [];
  const facts = [
    ["Team", content?.team],
    ["Location", content?.location],
    ["Poll", content?.poll && `${content.poll.question} (${(content.poll.options ?? []).join(" / ")})`],
  ].filter((fact) => fact[1]);

  return (
    <div>
      {!item.exists && <p className="mb-3 font-semibold text-foreground">Its owner has already deleted it. This is the copy we kept.</p>}
      {first.reported_type !== "user_profile" && media.length > 0 && (
        <div className={`mb-4 grid gap-1 overflow-hidden rounded-xl bg-ink ${media.length > 1 ? "sm:grid-cols-2" : ""}`}>
          <Clips media={media} />
        </div>
      )}
      <div className="flex items-start gap-4">
        {first.reported_type === "user_profile" &&
          media.map((url) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={url} src={url} alt="Profile picture" className="size-20 shrink-0 rounded-full object-cover" />
          ))}
        <div className="min-w-0 flex-1">
          {content?.text && (
            <p className="max-w-prose whitespace-pre-wrap break-words text-lg leading-relaxed text-foreground">{content.text}</p>
          )}
          {facts.length > 0 && (
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              {facts.map(([label, value]) => (
                <div key={label as string} className="contents">
                  <dt className="text-foreground-muted">{label as string}</dt>
                  <dd className="min-w-0 break-words text-foreground">{value as string}</dd>
                </div>
              ))}
            </dl>
          )}
          {!content && <p className="text-foreground-muted">It was gone before we could keep a copy.</p>}
          {content && !content.text && media.length === 0 && facts.length === 0 && (
            <p className="text-foreground-muted">
              {first.reported_type === "user_profile" ? "The profile has no picture, bio or team." : "It has no text or video."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function CaseCard({ item, now }: { item: Case; now: number }) {
  const { first, reports } = item;
  const thing = kindOf(first).toLowerCase();

  return (
    <li className="overflow-hidden rounded-2xl border border-border bg-white lg:grid lg:grid-cols-[minmax(0,1fr)_22rem]">
      <article className="min-w-0 p-5 sm:p-7" aria-label={`${kindOf(first)} by ${name(first.reported)}`}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h2 className="break-words text-xl font-bold tracking-tight text-foreground">{name(first.reported)}</h2>
            <p className="mt-0.5 text-sm text-foreground-muted">
              {kindOf(first)}
              {item.urgent && <span className="ml-2 rounded bg-red-700 px-1.5 py-0.5 font-semibold text-white">Urgent</span>}
            </p>
          </div>
          <Clock hours={hoursSince(reports[0].created_at, now)} />
        </div>

        <div className="mt-6">
          <Evidence item={item} />
        </div>

        <section className="mt-7 border-t border-border pt-5">
          <h3 className="text-sm font-semibold text-foreground">
            {reports.length === 1 ? "Why it was reported" : `Why ${reports.length} people reported it`}
          </h3>
          <ul className="mt-3 space-y-4">
            {reports.map((report) => (
              <li key={report.id} className="break-words text-sm">
                <p className="text-foreground">
                  <span className="font-semibold">{REPORT_REASONS[report.report_type] ?? report.report_type}</span>
                  <span className="text-foreground-muted">
                    , {name(report.reporter)}, {span(hoursSince(report.created_at, now))} ago
                  </span>
                </p>
                {report.description && (
                  <p className="mt-1 max-w-prose whitespace-pre-wrap text-foreground">“{report.description}”</p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6 border-t border-border pt-5 text-sm">
          <h3 className="font-semibold text-foreground">Their record</h3>
          {item.history.length === 0 ? (
            <p className="mt-1.5 text-foreground-muted">Nothing before this.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {item.history.map((action) => (
                <li key={action.id} className="flex gap-4">
                  <time dateTime={action.created_at} className="w-24 shrink-0 text-foreground-muted tabular-nums">
                    {day(action.created_at)}
                  </time>
                  <span className={action.lifted_at ? "text-foreground-muted" : "text-foreground"}>
                    {capital(what(action))}: {action.reason}
                    {action.lifted_at && " (taken back)"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </article>

      <aside className="border-t border-border bg-background p-5 sm:p-7 lg:border-l lg:border-t-0 lg:p-6" aria-label="Your decision">
        <div className="lg:sticky lg:top-6">
          <DecisionForm
            id={first.id}
            thing={thing}
            person={name(first.reported)}
            reasons={REPORT_REASONS}
            seenReasons={SEEN_REASONS}
            suggested={first.report_type === "other" ? "" : first.report_type}
            canRemove={item.exists && first.reported_type !== "user_profile"}
            canAct={first.reported !== null && !item.history.some((a) => a.action_type === "account_banned" && !a.lifted_at)}
          />
        </div>
      </aside>
    </li>
  );
}

function PostCard({ post, now }: { post: WaitingPost; now: number }) {
  const person = name(post.author);
  const facts = [
    post.location_name && `Played at ${post.location_name}`,
    ...post.polls.map(
      (poll) =>
        `Poll: ${poll.question} (${[...poll.poll_options].sort((a, b) => a.sort_order - b.sort_order).map((o) => o.text).join(" / ")})`
    ),
  ].filter(Boolean);
  return (
    <li className="overflow-hidden rounded-2xl border border-border bg-white">
      <PostClips count={post.media.length} incomplete={post.incomplete}>
        <article aria-label={`Post by ${person}`} className="flex flex-col">
          <WatchedClips media={post.media} />
          <div className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <h2 className="min-w-0 break-words text-lg font-bold tracking-tight text-foreground">{person}</h2>
              <Clock hours={hoursSince(post.created_at, now)} />
            </div>
            {post.caption && <p className="mt-3 whitespace-pre-wrap break-words text-foreground">{post.caption}</p>}
            {facts.map((fact) => (
              <p key={fact as string} className="mt-1 break-words text-sm text-foreground-muted">
                {fact}
              </p>
            ))}
            <div className="mt-5">
              <PostForm id={post.id} person={person} reasons={REPORT_REASONS} seenReasons={SEEN_REASONS} />
            </div>
          </div>
        </article>
      </PostClips>
    </li>
  );
}

function Posts({ posts, total, now }: { posts: WaitingPost[]; total: number; now: number }) {
  if (posts.length === 0) return <Empty title="No posts are waiting" text="A new account's first three posts show here before anyone else sees them." />;
  return (
    <>
      <p className="mb-5 max-w-prose text-sm text-foreground-muted">
        Only their author sees these. After three approved posts, an account&apos;s posts go up at once.
        {posts.length < total && ` The ${posts.length} longest waiting are shown.`}
      </p>
      <ul className="grid items-start gap-6 md:grid-cols-2">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} now={now} />
        ))}
      </ul>
    </>
  );
}

function Decisions({ standing, now }: { standing: Action[]; now: number }) {
  return (
    <>
      <p className="max-w-prose text-sm text-foreground-muted">
        If an appeal is right, take the decision back here. Something that was deleted can&apos;t be restored.
      </p>
      {standing.length === 0 ? (
        <Empty title="No decisions in force" text="Warnings, suspensions and bans show here, so you can take them back." />
      ) : (
        <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-white">
          {standing.map((action) => {
            const over = action.expires_at !== null && Date.parse(action.expires_at) <= now;
            return (
              <li key={action.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-6">
                <div className="min-w-0 text-sm">
                  <p className="break-words text-base font-semibold text-foreground">{name(action.person)}</p>
                  <p className="text-foreground">
                    {capital(what(action))}: {action.reason}
                  </p>
                  <p className="text-foreground-muted">
                    Since {day(action.created_at)}
                    {action.expires_at && `, ${over ? "ended" : "ends"} ${day(action.expires_at)}`}
                  </p>
                </div>
                <LiftForm id={action.id} what={`${what(action)} of ${name(action.person)}`} effect={LIFTED[action.action_type] ?? ""} />
              </li>
            );
          })}
        </ul>
      )}
      <LiftEmailForm />
    </>
  );
}

function Closed({ reports }: { reports: Report[] }) {
  if (reports.length === 0) return <Empty title="No closed reports" text="Reports you have decided on are kept here." />;
  return (
    <ul className="divide-y divide-border rounded-2xl border border-border bg-white">
      {reports.map((report) => (
        <li key={report.id} className="grid gap-x-6 gap-y-1 px-5 py-4 text-sm sm:grid-cols-[11rem_minmax(0,1fr)_auto] sm:px-6">
          <p className="font-semibold text-foreground">{outcome(report)}</p>
          <div className="min-w-0 break-words">
            <p className="text-foreground">
              {kindOf(report)} by {name(report.reported)}
            </p>
            {report.case?.content?.text && <p className="line-clamp-2 text-foreground-muted">“{report.case.content.text}”</p>}
            {report.case?.note && <p className="mt-1 text-foreground">Note: {report.case.note}</p>}
          </div>
          {report.reviewed_at && (
            <time dateTime={report.reviewed_at} className="text-foreground-muted tabular-nums">
              {day(report.reviewed_at)}
            </time>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ModerationView({
  view,
  cases,
  total,
  posts,
  closed,
  standing,
  signups,
  now,
}: {
  view: View;
  cases: Case[];
  total: number;
  posts: { posts: WaitingPost[]; total: number };
  closed: Report[];
  standing: Action[];
  signups: Signups;
  now: number;
}) {
  const shown = cases.reduce((n, item) => n + item.reports.length, 0);
  const longest = Math.max(
    0,
    ...[...cases.map((item) => item.reports[0]), ...posts.posts].map((waiting) => hoursSince(waiting.created_at, now))
  );
  const waiting = [total > 0 && many(total, "report"), posts.total > 0 && many(posts.total, "post")].filter(Boolean);
  const tabs: [View, string][] = [
    ["open", `Reports (${total})`],
    ["posts", `New posts (${posts.total})`],
    ["decisions", `In force (${standing.length})`],
    ["closed", "Closed"],
  ];

  return (
    <AdminPage
      current="/admin/moderation"
      title={waiting.length === 0 ? "Nothing is waiting" : `${waiting.join(" and ")} to review`}
      lead={
        waiting.length > 0 && (
          <>
            We promise an answer within {REVIEW_HOURS} hours. The longest wait: {timeLeft(longest).toLowerCase()}.
            {shown < total && ` ${shown} reports are shown: the urgent ones, then the longest waiting.`}
          </>
        )
      }
    >
      <nav aria-label="Reports" className="mb-6 mt-6 flex gap-4 overflow-x-auto border-b border-border sm:gap-6">
        {tabs.map(([key, label]) => (
          <Link
            key={key}
            href={key === "open" ? "/admin/moderation" : `/admin/moderation?view=${key}`}
            aria-current={key === view ? "page" : undefined}
            className={`-mb-px flex min-h-11 shrink-0 items-center border-b-2 text-sm font-semibold transition-colors ${
              key === view ? "border-primary text-foreground" : "border-transparent text-foreground-muted hover:text-foreground"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {view === "open" &&
        (cases.length === 0 ? (
          <Empty title="You're all caught up" text="New reports are emailed to you within five minutes." />
        ) : (
          <>
            <p className="mb-5 max-w-prose text-sm text-foreground">
              <strong>If something looks illegal</strong>, such as sexual content involving a minor or a real threat, don&apos;t
              delete or download it. Report it to the authorities first: deleting destroys the evidence.
            </p>
            <ul className="space-y-6">
              {cases.map((item) => (
                <CaseCard key={item.first.id} item={item} now={now} />
              ))}
            </ul>
          </>
        ))}
      {view === "posts" && <Posts {...posts} now={now} />}
      {view === "decisions" && <Decisions standing={standing} now={now} />}
      {view === "closed" && <Closed reports={closed} />}
      <LaunchList signups={signups} />
    </AdminPage>
  );
}
