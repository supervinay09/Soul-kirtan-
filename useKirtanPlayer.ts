"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track as trackAnalyticsEvent } from "@vercel/analytics";
import { playlists } from "@/lib/tracks";

const IFRAME_API_SRC = "https://www.youtube.com/iframe_api";

let apiLoadPromise: Promise<void> | null = null;

function loadYouTubeIframeApi(): Promise<void> {
  if (apiLoadPromise) return apiLoadPromise;

  apiLoadPromise = new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve();
      return;
    }
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      resolve();
    };
    if (!document.querySelector(`script[src="${IFRAME_API_SRC}"]`)) {
      const script = document.createElement("script");
      script.src = IFRAME_API_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return apiLoadPromise;
}

export function useKirtanPlayer() {
  const [playlistIndex, setPlaylistIndex] = useState(0);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const playerRef = useRef<YT.Player | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const wantsPlayRef = useRef(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const playlist = playlists[playlistIndex];
  const track = playlist.tracks[trackIndex];

  const attach = useCallback((el: HTMLDivElement | null) => {
    mountRef.current = el;
  }, []);

  // Create the single underlying player once a mount node exists.
  useEffect(() => {
    let cancelled = false;

    loadYouTubeIframeApi().then(() => {
      if (cancelled || !mountRef.current || playerRef.current) return;

      playerRef.current = new window.YT!.Player(mountRef.current, {
        videoId: playlists[0].tracks[0].videoId,
        playerVars: {
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          iv_load_policy: 3,
        },
        events: {
          onReady: () => {
            setIsReady(true);
            if (wantsPlayRef.current) {
              playerRef.current?.playVideo();
            }
          },
          onStateChange: (event) => {
            const state = event.data;
            if (state === window.YT!.PlayerState.PLAYING) {
              setIsPlaying(true);
              const dur = playerRef.current?.getDuration() ?? 0;
              if (dur > 0) setDuration(dur);
            } else if (state === window.YT!.PlayerState.PAUSED) {
              setIsPlaying(false);
            } else if (state === window.YT!.PlayerState.ENDED) {
              advance(1, true);
            }
          },
          onError: (event) => {
            trackAnalyticsEvent("youtube_playback_error", {
              code: event.data,
              videoId: track.videoId,
            });
            advance(1, wantsPlayRef.current);
          },
        },
      });
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll playback position while playing — the IFrame API has no timeupdate event.
  useEffect(() => {
    if (!isPlaying) {
      if (pollRef.current) clearInterval(pollRef.current);
      return;
    }
    pollRef.current = setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      setCurrentTime(player.getCurrentTime() ?? 0);
      const dur = player.getDuration() ?? 0;
      if (dur > 0) setDuration(dur);
    }, 250);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [isPlaying]);

  const cueOrLoad = useCallback((videoId: string, autoplay: boolean) => {
    const player = playerRef.current;
    if (!player) return;
    setCurrentTime(0);
    setDuration(0);
    wantsPlayRef.current = autoplay;
    if (autoplay) {
      player.loadVideoById(videoId);
    } else {
      player.cueVideoById(videoId);
    }
  }, []);

  function advance(delta: 1 | -1, keepPlaying: boolean) {
    setPlaylistIndex((currentPlaylistIndex) => {
      const currentPlaylist = playlists[currentPlaylistIndex];
      setTrackIndex((currentTrackIndex) => {
        const total = currentPlaylist.tracks.length;
        const nextIndex = (currentTrackIndex + delta + total) % total;
        const nextTrack = currentPlaylist.tracks[nextIndex];
        cueOrLoad(nextTrack.videoId, keepPlaying);
        return nextIndex;
      });
      return currentPlaylistIndex;
    });
  }

  const play = useCallback(() => {
    wantsPlayRef.current = true;
    if (isReady) {
      playerRef.current?.playVideo();
    }
  }, [isReady]);

  const pause = useCallback(() => {
    wantsPlayRef.current = false;
    playerRef.current?.pauseVideo();
  }, []);

  const toggle = useCallback(() => {
    if (isPlaying) pause();
    else play();
  }, [isPlaying, pause, play]);

  const next = useCallback(() => advance(1, isPlaying || wantsPlayRef.current), [isPlaying]);
  const prev = useCallback(() => advance(-1, isPlaying || wantsPlayRef.current), [isPlaying]);

  const switchPlaylist = useCallback(
    (id: string) => {
      const nextPlaylistIdx = playlists.findIndex((p) => p.id === id);
      if (nextPlaylistIdx === -1 || nextPlaylistIdx === playlistIndex) return;
      const keepPlaying = isPlaying || wantsPlayRef.current;
      setPlaylistIndex(nextPlaylistIdx);
      setTrackIndex(0);
      cueOrLoad(playlists[nextPlaylistIdx].tracks[0].videoId, keepPlaying);
    },
    [playlistIndex, isPlaying, cueOrLoad]
  );

  const seek = useCallback((seconds: number) => {
    playerRef.current?.seekTo(seconds, true);
    setCurrentTime(seconds);
  }, []);

  return {
    playlist,
    track,
    playlists,
    isPlaying,
    isReady,
    currentTime,
    duration,
    attach,
    play,
    pause,
    toggle,
    next,
    prev,
    seek,
    switchPlaylist,
  };
}

export type KirtanPlayer = ReturnType<typeof useKirtanPlayer>;
