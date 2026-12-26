import { cache } from "react";
import { supabase } from "@/lib/supabase";

export interface SharedRally {
  username: string;
  caption: string | null;
  clips: string[];
}

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Whoever posts writes these addresses, so only our own bucket is played.
const clipFolder = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/`;

/**
 * A post as a signed-out visitor may see it, or null. Row-level security
 * decides: a post of a private, banned or closed account is not returned.
 * Never read this with the service role.
 */
export const getSharedRally = cache(async (id: string): Promise<SharedRally | null> => {
  if (!uuid.test(id)) return null;
  const { data, error } = await supabase
    .from("highlights")
    .select("caption, mux_playback_id, video_urls, author:profiles(username)")
    .eq("id", id)
    .maybeSingle<{
      caption: string | null;
      mux_playback_id: string;
      video_urls: string[] | null;
      author: { username: string } | null;
    }>();
  if (error) throw new Error(`Could not read the post: ${error.message}`);
  if (!data?.author) return null;

  const clips = (data.video_urls?.length ? data.video_urls : [data.mux_playback_id]).filter((url) =>
    url.startsWith(clipFolder)
  );
  return clips.length ? { username: data.author.username, caption: data.caption, clips } : null;
});
