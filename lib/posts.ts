import { ownFiles } from "./reports";
import { supabaseAdmin } from "./supabaseAdmin";

// A new account's first posts, which nobody else sees until they are approved
// here (migration 079 in the app repo). Server only.

export interface WaitingPost {
  id: string;
  created_at: string;
  caption: string | null;
  tags: string[] | null;
  location_name: string | null;
  author: { username: string } | null;
  polls: { question: string; poll_options: { text: string; sort_order: number }[] }[];
  media: string[];
  /** A clip of it cannot be shown here, so nobody can say that it is fine. */
  incomplete: boolean;
}

interface Files {
  author_id: string;
  mux_playback_id: string;
  video_urls: string[] | null;
}

const filesOf = (post: Files) => ownFiles([post.mux_playback_id, ...(post.video_urls ?? [])], "videos", post.author_id);

/** The longest waiting first. */
export async function waitingPosts(): Promise<{ posts: WaitingPost[]; total: number }> {
  const { data, error, count } = await supabaseAdmin
    .from("highlights")
    .select(
      `id, created_at, caption, tags, location_name, author_id, mux_playback_id, video_urls,
       author:profiles!highlights_author_id_fkey(username), polls(question, poll_options(text, sort_order))`,
      { count: "exact" }
    )
    .eq("waiting", true)
    .order("created_at")
    .limit(30);
  if (error) throw new Error(error.message);
  const posts = await Promise.all(
    (data as unknown as (Omit<WaitingPost, "media" | "incomplete"> & Files)[]).map(async ({ author_id, mux_playback_id, video_urls, ...post }) => {
      const files = filesOf({ author_id, mux_playback_id, video_urls });
      const signed = files.length ? (await supabaseAdmin.storage.from("videos").createSignedUrls(files, 3600)).data : [];
      const polls = [post.polls ?? []].flat();
      const media = (signed ?? []).filter((file) => !file.error && file.signedUrl).map((file) => file.signedUrl);
      const clips = new Set([mux_playback_id, ...(video_urls ?? [])].filter(Boolean)).size;
      return { ...post, polls, media, incomplete: media.length === 0 || media.length < clips };
    })
  );
  return { posts, total: count ?? posts.length };
}

/** Deletes a waiting post's files. Before the post, so a failure leaves something to try again. */
export async function deleteWaitingFiles(id: string): Promise<void> {
  const { data, error } = await supabaseAdmin
    .from("highlights")
    .select("author_id, mux_playback_id, video_urls")
    .eq("id", id)
    .eq("waiting", true)
    .maybeSingle<Files>();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("POST_NOT_WAITING");
  const files = filesOf(data);
  if (files.length === 0) return;
  const removed = await supabaseAdmin.storage.from("videos").remove(files);
  if (removed.error) throw new Error(removed.error.message);
}
