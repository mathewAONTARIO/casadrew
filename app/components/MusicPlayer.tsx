"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

export default function MusicPlayer() {
  const [opened, setOpened] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  return (
    <div className="fixed bottom-6 left-6 z-40">
      {loaded && (
        <div
          className={`${opened ? "block" : "hidden"} mb-3 w-[280px] sm:w-[320px]`}
        >
          <iframe
            title="casadrew* Spotify playlist"
            src="https://open.spotify.com/embed/playlist/5qb5fKCkyJZGJ3CZxBPGIb?theme=0"
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className="rounded-xl"
          />
        </div>
      )}

      <button
        type="button"
        aria-expanded={opened}
        onClick={() => {
          setLoaded(true);
          setOpened(previous => !previous);
        }}
        className="rounded-full bg-black/60 backdrop-blur-sm border border-white/30 text-white px-5 py-3 text-sm transition-colors hover:bg-black/90"
      >
        {opened ? "− Hide music" : "♫ Music"}
      </button>
    </div>
  );
}