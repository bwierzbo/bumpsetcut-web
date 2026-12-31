// A flywheel contribution's files in the private `training-data` bucket:
// stills (older app builds) and clips (every rally of a processed video).
// The sender's app writes the paths, so one outside the sender's own folder is
// left out: it must not open or delete somebody else's file.
export function contributionFiles(
  row: { user_id?: unknown; frame_urls?: unknown; clip_urls?: unknown } | null | undefined,
): string[] {
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  return [...list(row?.frame_urls), ...list(row?.clip_urls)].filter((path): path is string => {
    if (typeof path !== "string") return false;
    const parts = path.split("/");
    return parts.length > 1 && parts[0] === row?.user_id && !parts.some((p) => p === "" || p === "." || p === "..");
  });
}
