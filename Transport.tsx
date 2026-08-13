function PrevIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full fill-current">
      <path d="M6 6h2v12H6zm3.5 6 9-6v12z" transform="translate(0)" />
      <path d="M18.5 6l-9 6 9 6z" />
    </svg>
  );
}

function NextIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full fill-current">
      <path d="M16 6h2v12h-2zM5.5 6l9 6-9 6z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full fill-current">
      <path d="M8 5.5v13l11-6.5z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full fill-current">
      <path d="M7 5h4v14H7zm6 0h4v14h-4z" />
    </svg>
  );
}

type TransportProps = {
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggle: () => void;
  size?: "sm" | "lg";
};

export default function Transport({
  isPlaying,
  onPrev,
  onNext,
  onToggle,
  size = "sm",
}: TransportProps) {
  const playButtonClass =
    size === "lg"
      ? "flex h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-b from-accent to-accent-dim text-ink ring-1 ring-white/25 shadow-[0_8px_20px_-4px_rgba(240,165,68,0.7)]"
      : "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-accent to-accent-dim text-ink shadow-[0_4px_12px_-2px_rgba(240,165,68,0.7)]";

  const sideButtonClass =
    size === "lg"
      ? "flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-white/80 transition hover:text-white active:scale-95"
      : "flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition hover:text-white active:scale-95";

  const iconSize = size === "lg" ? "h-5 w-5" : "h-4 w-4";
  const playIconSize = size === "lg" ? "h-6 w-6" : "h-4 w-4";

  return (
    <div className="flex items-center gap-1">
      <button type="button" aria-label="Previous track" onClick={onPrev} className={sideButtonClass}>
        <span className={iconSize}>
          <PrevIcon />
        </span>
      </button>
      <button
        type="button"
        aria-label={isPlaying ? "Pause" : "Play"}
        onClick={onToggle}
        className={playButtonClass}
      >
        <span className={playIconSize}>{isPlaying ? <PauseIcon /> : <PlayIcon />}</span>
      </button>
      <button type="button" aria-label="Next track" onClick={onNext} className={sideButtonClass}>
        <span className={iconSize}>
          <NextIcon />
        </span>
      </button>
    </div>
  );
}
