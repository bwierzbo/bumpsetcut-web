"use server";

import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// What the dashboard may change. A server action is its own public endpoint,
// so the fields are checked here too.
const FIELDS = ["status", "notes", "updated_by", "device", "date_tested", "updated_at"];

/** Saves one item's changes and says whether that worked. */
export async function saveTestItem(id: string, changes: Record<string, string | null>): Promise<boolean> {
  await requireAdmin();
  if (typeof id !== "string" || !Object.keys(changes).every((field) => FIELDS.includes(field))) return false;
  const { data, error } = await supabaseAdmin.from("test_items").update(changes).eq("id", id).select("id");
  return !error && data.length === 1;
}
