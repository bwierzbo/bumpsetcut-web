import { supabaseAdmin } from "./supabaseAdmin";

// Reports from the app, as /admin/moderation shows them. The tables and
// close_report() are migration 065 in the app repo. Server only.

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
export const URGENT_REASONS = ["self_harm", "violence"];
// What the Community Guidelines promise.
export const REVIEW_HOURS = 24;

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
}

/** Everything reported about one post, comment, message or profile. */
export interface Case {
  reports: Report[];
  first: Report;
  urgent: boolean;
  exists: boolean;
  media: string[];
  earlierRemovals: number;
}

const COLUMNS = `id, reported_type, reported_id, reported_user_id, report_type, description, status, created_at, reviewed_at,
  reporter:profiles!content_reports_reporter_id_fkey(username),
  reported:profiles!content_reports_reported_user_id_fkey(username),
  case:report_cases(content, note)`;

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

function ownFiles(addresses: (string | null | undefined)[], bucket: string, owner: string): string[] {
  return [...new Set(addresses.map((a) => ownFile(a, bucket, owner)).filter((p) => p !== null))];
}

async function mediaOf(report: Report): Promise<string[]> {
  const content = report.case?.content;
  if (!content) return [];
  const open = (bucket: string, paths: string[]) =>
    paths.map((path) => supabaseAdmin.storage.from(bucket).getPublicUrl(path).data.publicUrl);
  if (report.reported_type === "highlight") return open("videos", ownFiles(content.videos ?? [], "videos", content.owner));
  if (report.reported_type === "user_profile") return open("avatars", ownFiles([content.avatar], "avatars", content.owner));
  const clip = ownFile(content.clip, "message-media", content.owner);
  if (!clip) return [];
  const { data } = await supabaseAdmin.storage.from("message-media").createSignedUrl(clip, 3600);
  return data ? [data.signedUrl] : [];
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
  const [found, removals] = await Promise.all([
    existing(reports),
    people.length === 0
      ? []
      : supabaseAdmin
          .from("moderation_actions")
          .select("target_user_id")
          .eq("action_type", "content_removed")
          .in("target_user_id", people)
          .then((r) => must(r) as { target_user_id: string }[]),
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
        earlierRemovals: removals.filter((a) => a.target_user_id === first.reported_user_id).length,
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

async function one(table: string, columns: string, id: string): Promise<unknown> {
  const { data, error } = await supabaseAdmin.from(table).select(columns).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("REPORT_CONTENT_GONE");
  return data;
}
