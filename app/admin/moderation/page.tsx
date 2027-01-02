import type { Metadata } from "next";
import { ModerationView, VIEWS } from "./ModerationView";
import { requireAdmin } from "@/lib/admin";
import { waitingPosts } from "@/lib/posts";
import { signupCounts } from "@/lib/signups";
import { closedReports, openCases, standingActions } from "@/lib/reports";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Reports", robots: { index: false, follow: false } };

export default async function ModerationPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requireAdmin();
  const { view } = await searchParams;
  // A failed read shows Next's error page, never an empty list.
  // The launch list is the exception: it must not keep a report from being seen.
  const [{ cases, total }, posts, closed, standing, signups] = await Promise.all([
    openCases(),
    waitingPosts(),
    closedReports(),
    standingActions(),
    signupCounts(),
  ]);

  return (
    <ModerationView
      view={VIEWS.find((known) => known === view) ?? "open"}
      cases={cases}
      total={total}
      posts={posts}
      closed={closed}
      standing={standing}
      signups={signups}
      // eslint-disable-next-line react-hooks/purity -- rendered per request on the server
      now={Date.now()}
    />
  );
}
