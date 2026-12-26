"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Plays a post's clips. Starts muted, as browsers require; one after the other when there are several. */
export default function RallyPlayer({ clips, username }: { clips: string[]; username: string }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.current?.play().catch(() => {});
  }, [index]);

  function show(next: number) {
    setFailed(false);
    setIndex((next + clips.length) % clips.length);
  }

  return (
    <div>
      <div className="relative flex min-h-48 items-center justify-center overflow-hidden rounded-2xl bg-black">
        <video
          ref={video}
          src={clips[index]}
          aria-label={`Rally ${index + 1} of ${clips.length} by ${username}`}
          controls
          muted
          playsInline
          loop={clips.length === 1}
          preload="metadata"
          onEnded={() => show(index + 1)}
          onError={() => setFailed(true)}
          className="max-h-[70svh] w-full object-contain"
        />
        {failed && (
          <p role="alert" className="absolute inset-0 flex items-center justify-center bg-black p-6 text-center">
            This video couldn&apos;t be played. Check your connection and reload the page.
          </p>
        )}
      </div>
      {clips.length > 1 && (
        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => show(index - 1)}
            aria-label="Previous rally"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="timecode text-sm" aria-live="polite">
            Rally {index + 1} of {clips.length}
          </p>
          <button
            type="button"
            onClick={() => show(index + 1)}
            aria-label="Next rally"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
