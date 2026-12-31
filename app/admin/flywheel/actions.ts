"use server";

import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { revalidatePath } from "next/cache";
import { contributionFiles } from "@/lib/flywheel";

const FAILED = "That didn't work, and nothing was removed from the list. Try again.";

/** Deletes a contribution: its files in the private bucket first, then the row,
 *  so a failure leaves something to try again. Returns what went wrong, or null. */
export async function deleteContribution(_: string | null, form: FormData): Promise<string | null> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");

  const { data: row, error } = await supabaseAdmin
    .from("flywheel_contributions")
    .select("user_id, frame_urls, clip_urls")
    .eq("id", id)
    .maybeSingle();
  if (error) return FAILED;
  if (!row) return "It was already deleted. Reload the page.";

  const files = contributionFiles(row);
  if (files.length > 0) {
    const removed = await supabaseAdmin.storage.from("training-data").remove(files);
    if (removed.error) {
      console.error("flywheel: files", removed.error.message);
      return FAILED;
    }
  }
  const deleted = await supabaseAdmin.from("flywheel_contributions").delete().eq("id", id);
  if (deleted.error) {
    console.error("flywheel: row", deleted.error.message);
    return FAILED;
  }
  revalidatePath("/admin/flywheel");
  return null;
}
