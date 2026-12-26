"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { deleteReportedFiles, REPORT_REASONS } from "@/lib/reports";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const PROBLEMS: Record<string, string> = {
  REPORT_NOT_OPEN: "This report is already closed. Reload the page.",
  REPORT_CONTENT_GONE: "It was already deleted by its owner. Choose “No violation” or “Handled” to close the report.",
  REPORT_CANNOT_REMOVE: "A profile can't be removed here.",
};

/** Closes a report. Returns what went wrong, or null. */
export async function closeReport(_: string | null, form: FormData): Promise<string | null> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const outcome = String(form.get("outcome") ?? "");
  const reason = REPORT_REASONS[String(form.get("reason") ?? "")] ?? null;

  try {
    if (outcome === "removed") {
      if (!reason) return "Choose a reason first. The person whose content it was can see it.";
      await deleteReportedFiles(id);
    }
    const { error } = await supabaseAdmin.rpc("close_report", {
      p_report_id: id,
      p_outcome: outcome,
      p_reason: reason,
      p_note: String(form.get("note") ?? ""),
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const known = Object.keys(PROBLEMS).find((code) => message.includes(code));
    if (!known) console.error("closeReport:", message);
    return known ? PROBLEMS[known] : "That didn't work, and the report is still open. Try again.";
  }
  revalidatePath("/admin/moderation");
  return null;
}
