"use client";

type Rect = { top: number; left: number; width: number; height: number };

type VinylStageProps = {
  rect: Rect | null;
  isPlaying: boolean;
  attach: (el: HTMLDivElement | null) => void;
};

export default function VinylStage({ rect, isPlaying, attach }: VinylStageProps) {
  return (
    <div
      className="yt-stage vinyl-spin pointer-events-none fixed z-20 overflow-hidden rounded-full bg-black/60 transition-opacity duration-300"
      data-playing={isPlaying ? "true" : "false"}
      style={
        rect
          ? {
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              opacity: 1,
            }
          : { top: 0, left: 0, width: 1, height: 1, opacity: 0 }
      }
      aria-hidden="true"
    >
      <div ref={attach} className="absolute inset-0" />
      <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/70 ring-2 ring-white/40" />
    </div>
  );
}
