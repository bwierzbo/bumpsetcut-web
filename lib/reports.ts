import { supabaseAdmin } from "./supabaseAdmin";

// Reports from the app, as /admin/moderation shows them. The tables and
// functions are migrations 065 and 066 in the app repo. Server only.

export const REPORT_REASONS: Record<string, string> = {
  spam: "Spam",
  harassment: "Harassment or bullying",
  inappropriate_content: "Inappropriate content",
  impersonation: "Impersonation",
  violence: "Violence or threats",
  hate_speech: "Hate speech",
  self_harm: "Self-harm or suicide",
  other: "Something else",
};
// What the person it is about reads, after "Reason:".
export const SEEN_REASONS: Record<string, string> = { ...REPORT_REASONS, other: "Against our Community Guidelines" };
export const URGENT_REASONS = ["self_harm", "violence"];
// What the Community Guidelines promise.
export const REVIEW_HOURS = 24;

// What can be decided about the account, besides its content.
export const ACCOUNT_ACTIONS: Record<string, { label: string; action: string; days?: number }> = {
  warning: { label: "Warn", action: "warning" },
  suspend1: { label: "Suspend for 1 day", action: "suspension", days: 1 },
  suspend7: { label: "Suspend for 7 days", action: "suspension", days: 7 },
  suspend30: { label: "Suspend for 30 days", action: "suspension", days: 30 },
  ban: { label: "Ban", action: "ban" },
};
// How long someone can object, as the Community Guidelines say.
export const APPEAL_DAYS = 30;

export const KINDS: Record<string, string> = {
  highlight: "Post",
  comment: "Comment",
  message: "Direct message",
  user_profile: "Profile",
};
const TABLES: Record<string, string> = { highlight: "highlights", comment: "comments", message: "messages" };

interface ReportedContent {
  owner: string;
  text?: string | null;
  location?: string | null;
  videos?: (string | null)[] | null;
  poll?: { question: string; options: string[] | null } | null;
  clip?: string | null;
  username?: string;
  team?: string | null;
  avatar?: string | null;
}

export interface Report {
  id: string;
  reported_type: string;
  reported_id: string;
  reported_user_id: string | null;
  report_type: string;
  description: string | null;
  status: string;
  created_at: string;
  reviewed_at: string | null;
  reporter: { username: string } | null;
  reported: { username: string } | null;
  case: { content: ReportedContent | null; note: string | null } | null;
  actions: { action_type: string; created_at: string; expires_at: string | null }[];
}

/** One decision about a person. */
export interface Action {
  id: string;
  target_user_id: string;
  action_type: string;
  reason: string;
  created_at: string;
  expires_at: string | null;
  lifted_at: string | null;
  person: { username: string } | null;
}

const ACTION_COLUMNS = `id, target_user_id, action_type, reason, created_at, expires_at, lifted_at,
  person:profiles!moderation_actions_target_user_id_fkey(username)`;

/** Everything reported about one post, comment, message or profile. */
export interface Case {
  reports: Report[];
  first: Report;
  urgent: boolean;
  exists: boolean;
  media: string[];
  history: Action[];
}

const COLUMNS = `id, reported_type, reported_id, reported_user_id, report_type, description, status, created_at, reviewed_at,
  reporter:profiles!content_reports_reporter_id_fkey(username),
  reported:profiles!content_reports_reported_user_id_fkey(username),
  case:report_cases(content, note),
  actions:moderation_actions!moderation_actions_report_id_fkey(action_type, created_at, expires_at)`;

function must<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error || result.data === null) throw new Error(result.error?.message ?? "no answer");
  return result.data;
}

/** The path of one of the owner's own files in a bucket. A post's addresses are
 *  written by the app of whoever posted it, so anything else is ignored: never
 *  opened in a moderator's browser, and never deleted. */
export function ownFile(address: string | null | undefined, bucket: string, owner: string): string | null {
  if (!address) return null;
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/`;
  let path = address;
  if (address.includes("://")) {
    if (!address.startsWith(base)) return null;
    try {
      path = decodeURIComponent(address.slice(base.length).split(/[?#]/)[0]);
    } catch {
      return null;
    }
  }
  const parts = path.split("/");
  return parts[0] === owner && parts.length > 1 && !parts.some((p) => p === "" || p === "." || p === "..") ? path : null;
}

export function ownFiles(addresses: (string | null | undefined)[], bucket: string, owner: string): string[] {
  return [...new Set(addresses.map((a) => ownFile(a, bucket, owner)).filter((p) => p !== null))];
}

async function mediaOf(report: Report): Promise<string[]> {
  const content = report.case?.content;
  if (!content) return [];
  if (report.reported_type === "user_profile") {
    const pictures = ownFiles([content.avatar], "avatars", content.owner);
    return pictures.map((path) => supabaseAdmin.storage.from("avatars").getPublicUrl(path).data.publicUrl);
  }
  // Posted videos and message clips are private files.
  const [bucket, addresses] =
    report.reported_type === "highlight" ? ["videos", content.videos ?? []] : ["message-media", [content.clip]];
  const files = ownFiles(addresses, bucket, content.owner);
  if (!files.length) return [];
  const { data } = await supabaseAdmin.storage.from(bucket).createSignedUrls(files, 3600);
  return (data ?? []).filter((file) => !file.error && file.signedUrl).map((file) => file.signedUrl);
}

async function existing(reports: Report[]): Promise<Set<string>> {
  const found = new Set<string>();
  await Promise.all(
    Object.entries(TABLES).map(async ([type, table]) => {
      const ids = [...new Set(reports.filter((r) => r.reported_type === type).map((r) => r.reported_id))];
      if (ids.length === 0) return;
      const rows = must(await supabaseAdmin.from(table).select("id").in("id", ids)) as { id: string }[];
      rows.forEach((row) => found.add(`${type}:${row.id}`));
    })
  );
  return found;
}

/** Open reports, one entry per reported thing: urgent ones first, then the longest waiting. */
export async function openCases(): Promise<{ cases: Case[]; total: number }> {
  const waiting = () =>
    supabaseAdmin
      .from("content_reports")
      .select("reported_id", { count: "exact" })
      .eq("status", "pending")
      .order("created_at")
      .limit(50);
  // Urgent ones are asked for on their own, so a long queue can't hide them.
  const [oldest, urgent] = await Promise.all([waiting(), waiting().in("report_type", URGENT_REASONS)]);
  const things = [...new Set([...must(urgent), ...must(oldest)].map((r) => r.reported_id as string))];
  const total = oldest.count ?? things.length;
  if (things.length === 0) return { cases: [], total };
  const reports = must(
    await supabaseAdmin.from("content_reports").select(COLUMNS).eq("status", "pending").in("reported_id", things).order("created_at")
  ) as unknown as Report[];

  const groups = new Map<string, Report[]>();
  for (const report of reports) {
    const key = `${report.reported_type}:${report.reported_id}`;
    groups.set(key, [...(groups.get(key) ?? []), report]);
  }
  const people = [...new Set(reports.map((r) => r.reported_user_id).filter((id) => id !== null))];
  const [found, actions] = await Promise.all([
    existing(reports),
    people.length === 0
      ? []
      : supabaseAdmin
          .from("moderation_actions")
          .select(ACTION_COLUMNS)
          .in("target_user_id", people)
          .order("created_at", { ascending: false })
          .then((r) => must(r) as unknown as Action[]),
  ]);

  const cases = await Promise.all(
    [...groups].map(async ([key, group]) => {
      const first = group.find((r) => r.case?.content) ?? group[0];
      return {
        reports: group,
        first,
        urgent: group.some((r) => URGENT_REASONS.includes(r.report_type)),
        exists: first.reported_type === "user_profile" || found.has(key),
        media: await mediaOf(first),
        history: actions.filter((a) => a.target_user_id === first.reported_user_id),
      };
    })
  );
  cases.sort((a, b) => Number(b.urgent) - Number(a.urgent));
  return { cases, total };
}

export async function closedReports(): Promise<Report[]> {
  return must(
    await supabaseAdmin
      .from("content_reports")
      .select(COLUMNS)
      .neq("status", "pending")
      .order("reviewed_at", { ascending: false })
      .limit(30)
  ) as unknown as Report[];
}

/** What a moderator can still take back: every ban, and warnings and suspensions
 *  for as long as someone can object. No suspension runs longer than that. */
export async function standingActions(): Promise<Action[]> {
  const appealable = new Date(Date.now() - APPEAL_DAYS * 86_400_000).toISOString();
  return must(
    await supabaseAdmin
      .from("moderation_actions")
      .select(ACTION_COLUMNS)
      .is("lifted_at", null)
      .or(
        `action_type.eq.account_banned,and(action_type.in.(warning,account_suspended),created_at.gt.${appealable})`
      )
      .order("created_at", { ascending: false })
  ) as unknown as Action[];
}

/** Deletes the reported thing's files. They go before the row does: a post
 *  without its video can be removed again, a video without its post cannot be found. */
export async function deleteReportedFiles(reportId: string): Promise<void> {
  const report = must(
    await supabaseAdmin.from("content_reports").select("reported_type, reported_id, status").eq("id", reportId).single()
  ) as { reported_type: string; reported_id: string; status: string };
  if (report.status !== "pending") throw new Error("REPORT_NOT_OPEN");

  let bucket = "";
  let files: string[] = [];
  if (report.reported_type === "highlight") {
    const row = (await one("highlights", "author_id, mux_playback_id, video_urls", report.reported_id)) as {
      author_id: string;
      mux_playback_id: string;
      video_urls: string[] | null;
    };
    bucket = "videos";
    files = ownFiles([row.mux_playback_id, ...(row.video_urls ?? [])], bucket, row.author_id);
  } else if (report.reported_type === "message") {
    const row = (await one("messages", "sender_id, clip_path", report.reported_id)) as {
      sender_id: string;
      clip_path: string | null;
    };
    bucket = "message-media";
    files = ownFiles([row.clip_path], bucket, row.sender_id);
  }
  if (files.length > 0) must(await supabaseAdmin.storage.from(bucket).remove(files));
}

/** Files go before the database decides, so what it would refuse is refused first. */
export async function requireNotBanned(reportId: string): Promise<void> {
  const { reported_user_id: person } = must(
    await supabaseAdmin.from("content_reports").select("reported_user_id").eq("id", reportId).single()
  ) as { reported_user_id: string | null };
  if (!person) throw new Error("REPORT_NO_ACCOUNT");
  const bans = must(
    await supabaseAdmin
      .from("moderation_actions")
      .select("id")
      .eq("target_user_id", person)
      .eq("action_type", "account_banned")
      .is("lifted_at", null)
  );
  if (bans.length > 0) throw new Error("REPORT_ALREADY_BANNED");
}

async function one(table: string, columns: string, id: string): Promise<unknown> {
  const { data, error } = await supabaseAdmin.from(table).select(columns).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("REPORT_CONTENT_GONE");
  return data;
}
