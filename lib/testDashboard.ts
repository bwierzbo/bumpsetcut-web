import { supabaseAdmin } from "@/lib/supabaseAdmin";

export interface TestSection {
  id: string;
  name: string;
  sort_order: number;
}

export interface TestSubsection extends TestSection {
  section_id: string;
}

export interface TestItem {
  id: string;
  subsection_id: string;
  description: string;
  status: "pending" | "passed" | "failed" | "skipped" | "blocked";
  priority: "critical" | "high" | "medium" | "low";
  automated: boolean;
  automation_file: string | null;
  notes: string | null;
  updated_by: string | null;
  updated_at: string;
  device: string | null;
  date_tested: string | null;
}

/** The whole test plan. The tables are closed to visitors, so this reads with the server's key. */
export async function testPlan() {
  const [sections, subsections, items] = await Promise.all([
    supabaseAdmin.from("test_sections").select("*").order("sort_order"),
    supabaseAdmin.from("test_subsections").select("*").order("sort_order"),
    supabaseAdmin.from("test_items").select("*"),
  ]);
  const error = sections.error ?? subsections.error ?? items.error;
  if (error) throw new Error(`Could not read the test plan: ${error.message}`);
  return {
    sections: sections.data as TestSection[],
    subsections: subsections.data as TestSubsection[],
    // 2.10 after 2.9, and the same order after every change.
    items: (items.data as TestItem[]).sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true })),
  };
}
