import Link from "next/link";
import { logout } from "./auth";

const PAGES = [
  { href: "/admin/moderation", name: "Reports" },
  { href: "/admin/flywheel", name: "Training clips" },
  { href: "/admin/tests", name: "Tests" },
];

export function AdminHeader({ current }: { current: string }) {
  return (
    <nav className="mb-8 flex items-center justify-between gap-4" aria-label="Admin">
      <div className="flex gap-1">
        {PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            aria-current={page.href === current ? "page" : undefined}
            className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
              page.href === current ? "bg-secondary text-white" : "text-foreground-muted hover:text-foreground"
            }`}
          >
            {page.name}
          </Link>
        ))}
      </div>
      <form action={logout}>
        <button
          type="submit"
          className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm font-medium text-foreground-muted transition hover:text-foreground"
        >
          Sign out
        </button>
      </form>
    </nav>
  );
}
