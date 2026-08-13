"use client";

import { useEffect, useRef, useState } from "react";
import { useKirtanPlayer } from "./useKirtanPlayer";
import VinylStage from "./VinylStage";
import SeekBar from "./SeekBar";
import Transport from "./Transport";
import PlaylistSwitcher from "./PlaylistSwitcher";
import { formatTime } from "@/lib/format";

type Rect = { top: number; left: number; width: number; height: number };

function measure(el: HTMLElement | null): Rect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

export default function Player() {
  const player = useKirtanPlayer();

  const desktopSlotRef = useRef<HTMLDivElement | null>(null);
  const mobileSlotRef = useRef<HTMLDivElement | null>(null);
  const [stageRect, setStageRect] = useState<Rect | null>(null);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 640px)");

    function recalc() {
      const activeSlot = mql.matches ? desktopSlotRef.current : mobileSlotRef.current;
      const rect = measure(activeSlot);
      if (rect) setStageRect(rect);
    }

    recalc();
    // Layout can settle a frame late (safe-area insets, font swap), so measure again.
    const raf = requestAnimationFrame(recalc);

    window.addEventListener("resize", recalc);
    window.addEventListener("orientationchange", recalc);
    mql.addEventListener("change", recalc);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", recalc);
      window.removeEventListener("orientationchange", recalc);
      mql.removeEventListener("change", recalc);
    };
  }, []);

  const elapsed = formatTime(player.currentTime);
  const total = player.duration > 0 ? formatTime(player.duration) : "--:--";

  return (
    <div
      className="relative z-10 w-full max-w-xl px-4"
      style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <VinylStage rect={stageRect} isPlaying={player.isPlaying} attach={player.attach} />

      <p className="mb-4 text-center font-display text-2xl tracking-wide text-white/95 sm:text-3xl">
        Soul Kirtan
      </p>

      <PlaylistSwitcher
        playlists={player.playlists}
        activeId={player.playlist.id}
        onSelect={player.switchPlaylist}
      />

      {/* DESKTOP — single horizontal glass pill */}
      <div className="glass hidden items-center gap-4 rounded-full p-3 pr-5 sm:flex">
        <div ref={desktopSlotRef} className="h-20 w-20 shrink-0 self-start rounded-full" />

        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[17px] font-normal tracking-wide text-white">{player.track.title}</p>
          <p className="truncate text-[12.5px] text-white/70">{player.track.artist}</p>
          <SeekBar
            currentTime={player.currentTime}
            duration={player.duration}
            onSeek={player.seek}
          />
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-[10.5px] tabular-nums text-white/60">
            {elapsed} / {total}
          </span>
          <Transport
            isPlaying={player.isPlaying}
            onPrev={player.prev}
            onNext={player.next}
            onToggle={player.toggle}
            size="sm"
          />
        </div>
      </div>

      {/* MOBILE — stacked card */}
      <div className="glass flex flex-col gap-3 rounded-[26px] p-4 sm:hidden">
        <div className="flex items-center gap-3">
          <div ref={mobileSlotRef} className="h-16 w-16 shrink-0 self-start rounded-full" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[17px] font-normal tracking-wide text-white">{player.track.title}</p>
            <p className="truncate text-[12.5px] text-white/70">{player.track.artist}</p>
          </div>
        </div>

        <SeekBar currentTime={player.currentTime} duration={player.duration} onSeek={player.seek} />

        <div className="flex items-center justify-between">
          <span className="text-[10.5px] tabular-nums text-white/60">
            {elapsed} / {total}
          </span>
          <Transport
            isPlaying={player.isPlaying}
            onPrev={player.prev}
            onNext={player.next}
            onToggle={player.toggle}
            size="lg"
          />
          <span className="w-[46px]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
