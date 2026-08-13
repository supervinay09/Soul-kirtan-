import type { Playlist } from "@/lib/tracks";

type PlaylistSwitcherProps = {
  playlists: Playlist[];
  activeId: string;
  onSelect: (id: string) => void;
};

export default function PlaylistSwitcher({
  playlists,
  activeId,
  onSelect,
}: PlaylistSwitcherProps) {
  return (
    <div className="mb-3 flex justify-center gap-2">
      {playlists.map((playlist) => {
        const active = playlist.id === activeId;
        return (
          <button
            key={playlist.id}
            type="button"
            onClick={() => onSelect(playlist.id)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition sm:text-[13px] ${
              active
                ? "border-accent/60 bg-accent/20 text-white"
                : "border-white/10 bg-white/5 text-white/60 hover:text-white/85"
            }`}
          >
            {playlist.name}
          </button>
        );
      })}
    </div>
  );
}
