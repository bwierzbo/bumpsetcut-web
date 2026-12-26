import type { Metadata } from "next";
import { AdminHeader } from "../AdminHeader";
import Dashboard from "./Dashboard";
import { testPlan } from "@/lib/testDashboard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Test dashboard", robots: { index: false, follow: false } };

export default async function TestsPage() {
  const plan = await testPlan();
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-6 pt-10">
        <AdminHeader current="/admin/tests" />
      </div>
      <Dashboard plan={plan} />
    </main>
  );
}
