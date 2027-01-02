"use server";

import { headers } from "next/headers";
import { cleanEmail, saveSignup } from "@/lib/signups";

export type SignupState = { result: "idle" | "done" | "badEmail" | "failed"; email: string };

// Tries per internet address, in this server's memory only: never saved.
// Another server instance counts for itself; saveSignup has a limit for all.
const WINDOW_MS = 60_000;
const TRIES = 10;
const tries = new Map<string, { count: number; until: number }>();

function tooMany(address: string) {
  const now = Date.now();
  for (const [key, entry] of tries) if (entry.until <= now) tries.delete(key);
  const entry = tries.get(address) ?? { count: 0, until: now + WINDOW_MS };
  entry.count += 1;
  tries.set(address, entry);
  return entry.count > TRIES;
}

export async function signUp(_: SignupState, form: FormData): Promise<SignupState> {
  const typed = String(form.get("email") ?? "").slice(0, 300);
  // Nobody sees this field, so only a script fills it in. It is told all went well.
  if (form.get("topic")) return { result: "done", email: "" };

  const email = cleanEmail(typed);
  if (!email) return { result: "badEmail", email: typed };

  // Vercel sets this header itself, so a visitor can't make one up.
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(address) || !(await saveSignup(email, form.get("from")))) return { result: "failed", email: typed };
  return { result: "done", email: "" };
}
