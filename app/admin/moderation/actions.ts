"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { deleteWaitingFiles } from "@/lib/posts";
import { ACCOUNT_ACTIONS, deleteReportedFiles, requireNotBanned, SEEN_REASONS } from "@/lib/reports";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const PROBLEMS: Record<string, string> = {
  REPORT_NOT_OPEN: "This report is already closed. Reload the page.",
  REPORT_CONTENT_GONE: "It was already deleted by its owner. Choose “Keep” and close the report.",
  REPORT_CANNOT_REMOVE: "A profile can't be removed here.",
  REPORT_ALREADY_BANNED: "This person is already banned. Reload the page and try again.",
  REPORT_NO_ACCOUNT: "Their account no longer exists.",
  ACTION_NOT_OPEN: "This was already taken back. Reload the page.",
  POST_NOT_WAITING: "This post was already decided on, or deleted by its owner. Reload the page.",
  EMAIL_NOT_BANNED: "That email address isn't banned. Check the spelling.",
};

function problem(err: unknown, otherwise: string): string {
  const message = err instanceof Error ? err.message : String(err);
  const known = Object.keys(PROBLEMS).find((code) => message.includes(code));
  if (!known) console.error("moderation:", message);
  return known ? PROBLEMS[known] : otherwise;
}

/** Closes a report. Returns what went wrong, or null. */
export async function closeReport(_: string | null, form: FormData): Promise<string | null> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const outcome = String(form.get("outcome") ?? "");
  const reason = SEEN_REASONS[String(form.get("reason") ?? "")] ?? null;
  const chosen = String(form.get("account") ?? "");
  const account = Object.hasOwn(ACCOUNT_ACTIONS, chosen) ? ACCOUNT_ACTIONS[chosen] : null;
  if (chosen && !account) return "Choose what happens to the account again.";
  if (account && outcome === "dismissed") return "“No rule was broken” can't go with a decision about the account.";
  if ((account || outcome === "removed") && !reason) return "Choose a reason first. The person it is about can see it.";

  try {
    if (outcome === "removed") {
      if (account) await requireNotBanned(id);
      await deleteReportedFiles(id);
    }
    const { error } = await supabaseAdmin.rpc("close_report", {
      p_report_id: id,
      p_outcome: outcome,
      p_reason: reason,
      p_note: String(form.get("note") ?? ""),
      p_action: account?.action ?? null,
      p_days: account?.days ?? null,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    return problem(err, "That didn't work, and the report is still open. Try again.");
  }
  revalidatePath("/admin/moderation");
  return null;
}

/** Shows a new account's post to everyone, or deletes it. Returns what went wrong, or null. */
export async function decidePost(_: string | null, form: FormData): Promise<string | null> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const approve = form.get("approve") === "yes";
  const reason = SEEN_REASONS[String(form.get("reason") ?? "")] ?? null;
  if (!approve && !reason) return "Choose a rule first. The person can see it.";
  try {
    if (!approve) await deleteWaitingFiles(id);
    const { error } = await supabaseAdmin.rpc("review_post", { p_id: id, p_approve: approve, p_reason: reason });
    if (error) throw new Error(error.message);
  } catch (err) {
    return problem(err, "That didn't work, and the post is still waiting. Try again.");
  }
  revalidatePath("/admin/moderation");
  return null;
}

/** Takes back a warning, a suspension or a ban. Returns what went wrong, or null. */
export async function liftAction(_: string | null, form: FormData): Promise<string | null> {
  await requireAdmin();
  const { error } = await supabaseAdmin.rpc("lift_action", { p_action_id: String(form.get("id") ?? "") });
  if (error) return problem(new Error(error.message), "That didn't work. Try again.");
  revalidatePath("/admin/moderation");
  return null;
}

/** Takes back a ban whose account was deleted, by the email address it was made for. */
export async function liftEmailBan(_: string | null, form: FormData): Promise<string | null> {
  await requireAdmin();
  const { error } = await supabaseAdmin.rpc("lift_email_ban", { p_email: String(form.get("email") ?? "") });
  if (error) return problem(new Error(error.message), "That didn't work. Try again.");
  revalidatePath("/admin/moderation");
  return "Done. That address can be used again.";
}
