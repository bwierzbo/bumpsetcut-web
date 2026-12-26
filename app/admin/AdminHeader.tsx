import Link from "next/link";
import { logout } from "./auth";

const PAGES = [
  { href: "/admin/moderation", name: "Reports" },
  { href: "/admin/flywheel", name: "Training clips" },
  { href: "/admin/tests", name: "Tests" },
];

export function AdminHeader({ current }: { current: string }) {
  return (
    <nav className="mb-8 flex items-center justify-between gap-2" aria-label="Admin">
      <div className="flex sm:gap-1">
        {PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            aria-current={page.href === current ? "page" : undefined}
            className={`flex min-h-11 items-center whitespace-nowrap rounded-lg px-2.5 text-sm sm:px-3 font-semibold transition ${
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
          className="min-h-11 whitespace-nowrap rounded-lg border border-border bg-white px-2.5 text-sm sm:px-3 font-medium text-foreground-muted transition hover:text-foreground"
        >
          Sign out
        </button>
      </form>
    </nav>
  );
}
