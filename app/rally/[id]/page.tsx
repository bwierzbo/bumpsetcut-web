import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Button from "@/components/ui/Button";
import RallyPlayer from "./RallyPlayer";
import { siteConfig } from "@/lib/content";
import { getSharedRally } from "@/lib/rally";

// Read on every visit: a post can be deleted, or its account turn private.
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

// Message apps keep these previews, so the caption stays out of them.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const rally = await getSharedRally((await params).id);
  const title = rally ? `A rally by @${rally.username} - BumpSetCut` : "BumpSetCut";
  const description = rally ? "Watch it on BumpSetCut." : "This post isn't available.";
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, siteName: siteConfig.name, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}

export default async function SharedRallyPage({ params }: Props) {
  const { id } = await params;
  const rally = await getSharedRally(id);
  if (!rally) notFound();

  const onPhone = /iPhone|iPod/.test((await headers()).get("user-agent") ?? "");
  const report = `mailto:${siteConfig.emails.support}?subject=${encodeURIComponent("Report a post")}&body=${encodeURIComponent(
    `${siteConfig.url}/rally/${id}\n\nWhat is wrong with it?\n`
  )}`;

  return (
    <>
      <RallyPlayer clips={rally.clips} username={rally.username} />
      <h1 className="mt-5 break-words text-lg font-semibold">@{rally.username}</h1>
      {rally.caption && (
        <p className="mt-1 whitespace-pre-line break-words leading-relaxed text-on-ink-muted">{rally.caption}</p>
      )}
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Button href={siteConfig.appStoreUrl} comingSoon={siteConfig.appStoreComingSoon}>
          Get the app
        </Button>
        {onPhone && (
          <Button variant="light" href={`bumpsetcut://highlight/${id}`}>
            Open in the app
          </Button>
        )}
      </div>
      <a href={report} className="mt-6 inline-flex min-h-11 items-center text-sm text-on-ink-muted underline">
        Report this post
      </a>
    </>
  );
}
