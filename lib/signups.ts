import { supabaseAdmin } from "./supabaseAdmin";

// The launch list: who gets the one email when the app is out. The table is
// migration 083 in the app repo. Server only. Never log an address.

export const SOURCES = ["instagram", "tiktok", "youtube", "facebook"] as const;
const NAMES: Record<(typeof SOURCES)[number], string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  facebook: "Facebook",
};

// More than this in an hour is a script, not an audience.
const HOURLY_LIMIT = 1000;

/** The address as it is saved, or null if it can't be one. */
export function cleanEmail(given: unknown): string | null {
  const email = typeof given === "string" ? given.trim().toLowerCase() : "";
  const looksRight = /^[^\s@,;:<>()[\]"\\]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(email);
  return looksRight && email.length <= 254 ? email : null;
}

/** Saves an address once. True also when it was on the list already. */
export async function saveSignup(email: string, from: unknown): Promise<boolean> {
  const recent = await supabaseAdmin
    .from("launch_signups")
    .select("*", { count: "exact", head: true })
    .gte("created_at", new Date(Date.now() - 3_600_000).toISOString());
  if (recent.error || recent.count === null) {
    console.error("launch list: could not count:", recent.error?.code ?? recent.status);
    return false;
  }
  if (recent.count >= HOURLY_LIMIT) {
    console.error("launch list: hourly limit reached");
    return false;
  }
  const source = SOURCES.find((known) => known === from) ?? null;
  const { error } = await supabaseAdmin
    .from("launch_signups")
    .upsert({ email, source }, { onConflict: "email", ignoreDuplicates: true });
  // The code only: the details of a database error can hold the address.
  if (error) console.error("launch list: could not save:", error.code);
  return !error;
}

/** How many signed up, and from where. Null if it can't be read. */
export async function signupCounts(): Promise<{ total: number; sources: [string, number][] } | null> {
  const count = () => supabaseAdmin.from("launch_signups").select("*", { count: "exact", head: true });
  const [all, ...each] = await Promise.all([count(), ...SOURCES.map((source) => count().eq("source", source))]);
  if ([all, ...each].some((read) => read.error || read.count === null)) return null;
  const total = all.count ?? 0;
  const sources = SOURCES.map((source, i): [string, number] => [NAMES[source], each[i].count ?? 0]);
  const known = sources.reduce((sum, [, n]) => sum + n, 0);
  return { total, sources: [...sources, ["No platform link", Math.max(0, total - known)]] };
}
