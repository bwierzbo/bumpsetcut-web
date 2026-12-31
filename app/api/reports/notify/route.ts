import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { REVIEW_HOURS, URGENT_REASONS } from "@/lib/reports";

export const runtime = "nodejs";

/** The ids of waiting posts nobody has been told of. A failure here is only
 *  logged: it must not hold back a report. */
async function unseenPosts(): Promise<string[]> {
  const waiting = await supabaseAdmin.from("highlights").select("id").eq("waiting", true).order("created_at").limit(100);
  const ids = (waiting.data ?? []).map((row) => row.id as string);
  const unseen =
    ids.length === 0
      ? waiting
      : await supabaseAdmin.from("post_reviews").select("id:highlight_id").in("highlight_id", ids).is("alerted_at", null).order("highlight_id");
  const error = waiting.error ?? unseen.error;
  if (error) console.error("reports/notify: waiting posts:", error.message);
  return error ? [] : (unseen.data ?? []).map((row) => row.id as string);
}

// Emails admin@bumpsetcut.com about reports and waiting first posts nobody has
// been told of. The database calls it every five minutes while there are any
// (migrations 065 and 079 in the app repo). It takes no input and says nothing
// about them, so it needs no secret: calling it when all are alerted does nothing.
export async function POST() {
  const [{ data, error }, posts] = await Promise.all([
    supabaseAdmin
      .from("report_cases")
      .select("report_id, report:content_reports!inner(report_type, status)")
      .is("alerted_at", null)
      .eq("report.status", "pending")
      .order("report_id")
      .limit(100),
    unseenPosts(),
  ]);
  if (error) {
    console.error("reports/notify:", error.message);
    return NextResponse.json({ error: "could not read the reports" }, { status: 500 });
  }
  if (data.length === 0 && posts.length === 0) return NextResponse.json({ ok: true });

  const ids = data.map((row) => row.report_id as string);
  const urgent = (data as unknown as { report: { report_type: string } }[]).filter((row) =>
    URGENT_REASONS.includes(row.report.report_type)
  ).length;
  const many = (n: number, thing: string) => (n === 0 ? [] : [`${n} new ${thing}${n === 1 ? "" : "s"}`]);
  const count = [...many(ids.length, "report"), ...many(posts.length, "post")].join(" and ");
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bumpsetcut.com";

  // Sent first and marked after: a report is never marked without an email. The
  // key makes a repeat of the same email, from two calls at once, go out once.
  const resend = new Resend(process.env.RESEND_API_KEY);
  const sent = await resend.emails.send(
    {
      from: `BumpSetCut Reports <${process.env.FLYWHEEL_FROM_EMAIL ?? "onboarding@resend.dev"}>`,
      to: "admin@bumpsetcut.com",
      subject: urgent > 0 ? `Urgent: ${count}, ${urgent} report${urgent === 1 ? "" : "s"} about violence or self-harm` : `${count} to review`,
      // What was reported stays out of the email: it can be private or graphic.
      html: `<p>${count} from the app. We promise to look within ${REVIEW_HOURS} hours.</p>
        <p><a href="${site}/admin/moderation${ids.length === 0 ? "?view=posts" : ""}">Open the page</a></p>`,
    },
    { idempotencyKey: `reports-${createHash("sha256").update([...ids, ...posts].join()).digest("hex")}` }
  );
  if (sent.error) {
    console.error("reports/notify:", sent.error.message);
    return NextResponse.json({ error: "could not send the email" }, { status: 502 });
  }

  const alerted = { alerted_at: new Date().toISOString() };
  const marked = await Promise.all([
    supabaseAdmin.from("report_cases").update(alerted).in("report_id", ids),
    supabaseAdmin.from("post_reviews").update(alerted).in("highlight_id", posts),
  ]);
  const wrong = marked.find((result) => result.error)?.error;
  if (wrong) {
    console.error("reports/notify:", wrong.message);
    return NextResponse.json({ error: "could not mark the reports" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
