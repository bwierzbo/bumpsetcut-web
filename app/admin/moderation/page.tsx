import type { Metadata } from "next";
import { ModerationView, VIEWS } from "./ModerationView";
import { closedReports, openCases, standingActions } from "@/lib/reports";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Reports", robots: { index: false, follow: false } };

export default async function ModerationPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  // A failed read shows Next's error page, never an empty list.
  const [{ cases, total }, closed, standing] = await Promise.all([openCases(), closedReports(), standingActions()]);

  return (
    <ModerationView
      view={VIEWS.find((known) => known === view) ?? "open"}
      cases={cases}
      total={total}
      closed={closed}
      standing={standing}
      // eslint-disable-next-line react-hooks/purity -- rendered per request on the server
      now={Date.now()}
    />
  );
}
