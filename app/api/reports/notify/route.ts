import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { REVIEW_HOURS, URGENT_REASONS } from "@/lib/reports";

export const runtime = "nodejs";

// Emails admin@bumpsetcut.com about reports nobody has been told of. The
// database calls it every five minutes while there are any (migration 065 in
// the app repo). It takes no input and says nothing about the reports, so it
// needs no secret: calling it when all are alerted does nothing.
export async function POST() {
  const { data, error } = await supabaseAdmin
    .from("report_cases")
    .select("report_id, report:content_reports!inner(report_type, status)")
    .is("alerted_at", null)
    .eq("report.status", "pending")
    .order("report_id")
    .limit(100);
  if (error) {
    console.error("reports/notify:", error.message);
    return NextResponse.json({ error: "could not read the reports" }, { status: 500 });
  }
  if (data.length === 0) return NextResponse.json({ ok: true });

  const ids = data.map((row) => row.report_id as string);
  const urgent = (data as unknown as { report: { report_type: string } }[]).filter((row) =>
    URGENT_REASONS.includes(row.report.report_type)
  ).length;
  const count = `${ids.length} new report${ids.length === 1 ? "" : "s"}`;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bumpsetcut.com";

  // Sent first and marked after: a report is never marked without an email. The
  // key makes a repeat of the same email, from two calls at once, go out once.
  const resend = new Resend(process.env.RESEND_API_KEY);
  const sent = await resend.emails.send(
    {
      from: `BumpSetCut Reports <${process.env.FLYWHEEL_FROM_EMAIL ?? "onboarding@resend.dev"}>`,
      to: "admin@bumpsetcut.com",
      subject: urgent > 0 ? `Urgent: ${count}, ${urgent} about violence or self-harm` : `${count} to review`,
      // What was reported stays out of the email: it can be private or graphic.
      html: `<p>${count} from the app. We promise to look within ${REVIEW_HOURS} hours.</p>
        <p><a href="${site}/admin/moderation">Open the reports</a></p>`,
    },
    { idempotencyKey: `reports-${createHash("sha256").update(ids.join()).digest("hex")}` }
  );
  if (sent.error) {
    console.error("reports/notify:", sent.error.message);
    return NextResponse.json({ error: "could not send the email" }, { status: 502 });
  }

  const marked = await supabaseAdmin.from("report_cases").update({ alerted_at: new Date().toISOString() }).in("report_id", ids);
  if (marked.error) {
    console.error("reports/notify:", marked.error.message);
    return NextResponse.json({ error: "could not mark the reports" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
