import type { Metadata } from "next";
import { AdminPage } from "../AdminPage";
import Dashboard from "./Dashboard";
import { requireAdmin } from "@/lib/admin";
import { testPlan } from "@/lib/testDashboard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Tests", robots: { index: false, follow: false } };

export default async function TestsPage() {
  await requireAdmin();
  const plan = await testPlan();
  return (
    <AdminPage current="/admin/tests" title="Test plan" lead="What to check before a release, and how it went. Changes save as you make them.">
      <Dashboard plan={plan} />
    </AdminPage>
  );
}
