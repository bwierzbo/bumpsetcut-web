import type { Metadata } from "next";
import { login } from "../auth";
import { SignInButton } from "./SignInButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin sign-in", robots: { index: false, follow: false } };

const FIELD =
  "mt-1.5 w-full rounded-lg border border-border bg-white px-3 py-2.5 text-base font-normal text-foreground outline-none focus:border-primary";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary px-4 py-10">
      <div className="w-full max-w-sm">
        <h1 className="display-sm text-4xl text-white">BumpSetCut admin</h1>
        <p className="mt-2 text-white/70">Reports, training clips and tests.</p>
        <form action={login} className="mt-6 rounded-2xl bg-white p-6">
          {error && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">
              That username and password don&apos;t match. Try again.
            </p>
          )}
          <input type="hidden" name="next" value={next ?? ""} />
          <label className="block text-sm font-semibold text-foreground">
            Username
            <input name="username" required autoComplete="username" autoCapitalize="none" autoFocus className={FIELD} />
          </label>
          <label className="mt-4 block text-sm font-semibold text-foreground">
            Password
            <input name="password" type="password" required autoComplete="current-password" className={FIELD} />
          </label>
          <SignInButton />
        </form>
      </div>
    </main>
  );
}
