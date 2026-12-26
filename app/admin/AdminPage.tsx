import type { ReactNode } from "react";
import { AdminHeader } from "./AdminHeader";
import { DoneMessages } from "./Done";

/** The frame every admin page shares: menu, headline, one line under it. */
export function AdminPage({
  current,
  title,
  lead,
  children,
}: {
  current: string;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <DoneMessages>
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <AdminHeader current={current} />
          <h1 className="display-sm text-4xl text-foreground sm:text-5xl">{title}</h1>
          {lead && <p className="mt-2 max-w-prose text-foreground-muted">{lead}</p>}
          {children}
        </div>
      </main>
    </DoneMessages>
  );
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-5 rounded-2xl border border-dashed border-border px-6 py-14 text-center">
      <p className="text-lg font-bold text-foreground">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-foreground-muted">{text}</p>
    </div>
  );
}

export function day(date: string) {
  return new Date(date).toLocaleDateString("en-US", { timeZone: "America/Denver", dateStyle: "medium" });
}
