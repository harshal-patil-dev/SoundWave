import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import {
  TRACKS,
  DEFAULT_PLAYLISTS,
  getTrackById,
  loadPersistedState,
  savePersistedState,
  clearPersistedState,
} from "../services/musicService";
import { useAudioPlayer } from "../hooks/useAudioPlayer";
import {
  DEFAULT_PALETTE,
  getCachedPalette,
  extractPaletteFromImage,
} from "../utils/colorTheme";

const MusicContext = createContext(null);

const DEFAULT_QUEUE_IDS = TRACKS.slice(0, 6).map((t) => t.id);

function normalizeHistoryIds(ids) {
  if (!Array.isArray(ids)) return [];
  const seen = new Set();
  const normalized = [];
  for (const id of ids) {
    if (typeof id === "string" && !seen.has(id) && getTrackById(id)) {
      seen.add(id);
      normalized.push(id);
    }
  }
  return normalized.slice(0, 12);
}

export function MusicProvider({ children }) {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [queueIds, setQueueIds] = useState(() => {
    const saved = persisted?.queueIds;
    if (Array.isArray(saved) && saved.length > 0) {
      const valid = saved.filter((id) => getTrackById(id));
      if (valid.length > 0) return valid;
    }
    return DEFAULT_QUEUE_IDS;
  });

  const [currentIndex, setCurrentIndex] = useState(() => {
    const idx = persisted?.currentIndex;
    if (typeof idx === "number" && idx >= 0) return idx;
    return 0;
  });

  const [volume, setVolume] = useState(() =>
    typeof persisted?.volume === "number" ? persisted.volume : 75
  );
  const [isMuted, setIsMuted] = useState(() => Boolean(persisted?.isMuted));
  const [shuffle, setShuffle] = useState(() => Boolean(persisted?.shuffle));
  const [repeatMode, setRepeatMode] = useState(
    () => persisted?.repeatMode || "off"
  );
  const [playbackRate, setPlaybackRate] = useState(
    () => persisted?.playbackRate || 1
  );

  const [likedIds, setLikedIds] = useState(() =>
    Array.isArray(persisted?.likedIds)
      ? persisted.likedIds
      : ["track-neon-pulse", "track-crimson-tide", "track-brass-lantern"]
  );

  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState(() =>
    normalizeHistoryIds(persisted?.recentlyPlayedIds)
  );

  const [playlists, setPlaylists] = useState(() =>
    Array.isArray(persisted?.playlists)
      ? persisted.playlists
      : DEFAULT_PLAYLISTS
  );

  const [adaptiveTheme, setAdaptiveTheme] = useState(() =>
    persisted?.adaptiveTheme !== undefined ? Boolean(persisted.adaptiveTheme) : true
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [isExpandedPlayerOpen, setIsExpandedPlayerOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [toast, setToast] = useState(null);
  const [paletteVersion, setPaletteVersion] = useState(0);
  const toastTimerRef = useRef(null);
  const currentTimeRef = useRef(0);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  const safeIndex =
    queueIds.length > 0 ? Math.min(currentIndex, queueIds.length - 1) : -1;
  const currentTrack =
    safeIndex >= 0 ? getTrackById(queueIds[safeIndex]) : null;
  const queueTracks = useMemo(
    () => queueIds.map(getTrackById).filter(Boolean),
    [queueIds]
  );

  const recordRecentlyPlayed = useCallback((trackId) => {
    if (!trackId || !getTrackById(trackId)) return;
    setRecentlyPlayedIds((prev) => {
      if (prev[0] === trackId) return prev;
      return [trackId, ...prev.filter((id) => id !== trackId)].slice(0, 12);
    });
  }, []);

  const handleNextRef = useRef(null);
  const handlePrevRef = useRef(null);

  const {
    audioRef,
    analyserRef,
    isPlaying,
    isLoading: isAudioLoading,
    audioError,
    currentTime,
    duration,
    play,
    pause,
    toggle: toggleAudio,
    seek,
    requestAutoPlayNext,
  } = useAudioPlayer({
    currentTrack,
    initialTime: persisted?.currentTime || 0,
    volume,
    isMuted,
    playbackRate,
    repeatMode,
    onTrackEnded: () => handleNextRef.current?.(true),
    onNext: () => handleNextRef.current?.(false),
    onPrevious: () => handlePrevRef.current?.(),
    onPlaybackError: showToast,
    onPlaybackStart: recordRecentlyPlayed,
  });

  const playNext = useCallback(
    (fromEnded = false) => {
      if (queueIds.length === 0) return;

      if (shuffle && queueIds.length > 1) {
        let nextIdx = safeIndex;
        let attempts = 0;
        while (nextIdx === safeIndex && attempts < 10) {
          nextIdx = Math.floor(Math.random() * queueIds.length);
          attempts++;
        }
        requestAutoPlayNext();
        setCurrentIndex(nextIdx);
        recordRecentlyPlayed(queueIds[nextIdx]);
        return;
      }

      if (safeIndex + 1 < queueIds.length) {
        requestAutoPlayNext();
        const nextIdx = safeIndex + 1;
        setCurrentIndex(nextIdx);
        recordRecentlyPlayed(queueIds[nextIdx]);
      } else if (repeatMode === "all" || !fromEnded) {
        requestAutoPlayNext();
        setCurrentIndex(0);
        recordRecentlyPlayed(queueIds[0]);
      } else {
        pause();
      }
    },
    [
      queueIds,
      safeIndex,
      shuffle,
      repeatMode,
      requestAutoPlayNext,
      recordRecentlyPlayed,
      pause,
    ]
  );

  useEffect(() => {
    currentTimeRef.current = currentTime;
  }, [currentTime]);

  const playPrevious = useCallback(() => {
    if (queueIds.length === 0) return;
    if (currentTimeRef.current > 3) {
      seek(0);
      return;
    }
    requestAutoPlayNext();
    const prevIdx =
      safeIndex > 0 ? safeIndex - 1 : queueIds.length - 1;
    setCurrentIndex(prevIdx);
    recordRecentlyPlayed(queueIds[prevIdx]);
  }, [
    queueIds,
    seek,
    safeIndex,
    requestAutoPlayNext,
    recordRecentlyPlayed,
  ]);

  useEffect(() => {
    handleNextRef.current = playNext;
    handlePrevRef.current = playPrevious;
  }, [playNext, playPrevious]);

  const playTrack = useCallback(
    (trackOrId, customQueueIds = null) => {
      const track =
        typeof trackOrId === "string" ? getTrackById(trackOrId) : trackOrId;
      if (!track) return;

      if (currentTrack?.id === track.id && !customQueueIds) {
        if (!isPlaying) {
          recordRecentlyPlayed(track.id);
        }
        toggleAudio();
        return;
      }

      requestAutoPlayNext();
      recordRecentlyPlayed(track.id);

      if (Array.isArray(customQueueIds) && customQueueIds.length > 0) {
        const validIds = customQueueIds.filter((id) => getTrackById(id));
        const idx = validIds.indexOf(track.id);
        if (idx >= 0) {
          setQueueIds(validIds);
          setCurrentIndex(idx);
        } else {
          setQueueIds([track.id, ...validIds]);
          setCurrentIndex(0);
        }
      } else {
        const existingIdx = queueIds.indexOf(track.id);
        if (existingIdx >= 0) {
          setCurrentIndex(existingIdx);
        } else {
          const insertAt = Math.max(0, safeIndex + 1);
          const updated = [...queueIds];
          updated.splice(insertAt, 0, track.id);
          setQueueIds(updated);
          setCurrentIndex(insertAt);
        }
      }

      if (currentTrack?.id === track.id) {
        if (!isPlaying) {
          play();
        }
        return;
      }
    },
    [
      currentTrack,
      isPlaying,
      toggleAudio,
      requestAutoPlayNext,
      recordRecentlyPlayed,
      queueIds,
      safeIndex,
      play,
    ]
  );

  const playQueueIndex = useCallback(
    (index) => {
      if (index < 0 || index >= queueIds.length) return;
      requestAutoPlayNext();
      setCurrentIndex(index);
      recordRecentlyPlayed(queueIds[index]);
      if (index === safeIndex && !isPlaying) {
        play();
      }
    },
    [queueIds, safeIndex, isPlaying, requestAutoPlayNext, recordRecentlyPlayed, play]
  );

  const addToQueue = useCallback(
    (trackOrId) => {
      const id = typeof trackOrId === "string" ? trackOrId : trackOrId?.id;
      const track = getTrackById(id);
      if (!track) return;
      setQueueIds((prev) => [...prev, track.id]);
      showToast(`Added "${track.title}" to queue`);
    },
    [showToast]
  );

  const playNextInQueue = useCallback(
    (trackOrId) => {
      const id = typeof trackOrId === "string" ? trackOrId : trackOrId?.id;
      const track = getTrackById(id);
      if (!track) return;
      setQueueIds((prev) => {
        const next = [...prev];
        const insertAt = Math.min(next.length, Math.max(0, safeIndex + 1));
        next.splice(insertAt, 0, track.id);
        return next;
      });
      showToast(`"${track.title}" will play next`);
    },
    [safeIndex, showToast]
  );

  const removeFromQueue = useCallback(
    (index) => {
      setQueueIds((prev) => {
        if (index < 0 || index >= prev.length) return prev;
        const next = prev.filter((_, idx) => idx !== index);
        if (next.length === 0) {
          setCurrentIndex(0);
          pause();
          return [];
        }
        if (index < safeIndex) {
          setCurrentIndex((ci) => Math.max(0, ci - 1));
        } else if (index === safeIndex) {
          setCurrentIndex((ci) => Math.min(ci, next.length - 1));
        }
        return next;
      });
    },
    [safeIndex, pause]
  );

  const reorderQueue = useCallback(
    (fromIndex, toIndex) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= queueIds.length ||
        toIndex >= queueIds.length
      ) {
        return;
      }
      const activeId = queueIds[safeIndex];
      const next = [...queueIds];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      setQueueIds(next);
      const newActiveIndex = next.indexOf(activeId);
      if (newActiveIndex >= 0) {
        setCurrentIndex(newActiveIndex);
      }
    },
    [queueIds, safeIndex]
  );

  const clearUpcomingQueue = useCallback(() => {
    if (!currentTrack) {
      setQueueIds([]);
      setCurrentIndex(0);
      return;
    }
    setQueueIds([currentTrack.id]);
    setCurrentIndex(0);
    showToast("Cleared upcoming queue");
  }, [currentTrack, showToast]);

  const toggleLike = useCallback(
    (trackId) => {
      const track = getTrackById(trackId);
      setLikedIds((prev) => {
        const exists = prev.includes(trackId);
        if (track) {
          showToast(
            exists
              ? `Removed "${track.title}" from Liked`
              : `Saved "${track.title}" to Liked`
          );
        }
        return exists
          ? prev.filter((id) => id !== trackId)
          : [trackId, ...prev];
      });
    },
    [showToast]
  );

  const createPlaylist = useCallback(
    (name, description = "", initialTrackIds = []) => {
      const cleanName = (name || "").trim();
      if (!cleanName) return null;
      const newPlaylist = {
        id: `pl-${Date.now()}`,
        name: cleanName,
        description:
          (description || "").trim() || "Custom SoundWave playlist",
        songIds: initialTrackIds,
        createdAt: new Date().toISOString(),
      };
      setPlaylists((prev) => [newPlaylist, ...prev]);
      showToast(`Created playlist "${cleanName}"`);
      return newPlaylist;
    },
    [showToast]
  );

  const renamePlaylist = useCallback(
    (playlistId, newName, newDescription) => {
      const cleanName = (newName || "").trim();
      if (!cleanName) return;
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId
            ? {
                ...pl,
                name: cleanName,
                description:
                  newDescription !== undefined
                    ? newDescription.trim()
                    : pl.description,
              }
            : pl
        )
      );
      showToast(`Renamed playlist to "${cleanName}"`);
    },
    [showToast]
  );

  const deletePlaylist = useCallback(
    (playlistId) => {
      setPlaylists((prev) => {
        const target = prev.find((p) => p.id === playlistId);
        if (target) showToast(`Deleted "${target.name}"`);
        return prev.filter((p) => p.id !== playlistId);
      });
    },
    [showToast]
  );

  const addTrackToPlaylist = useCallback(
    (playlistId, trackId) => {
      const track = getTrackById(trackId);
      let targetName = "";
      let alreadyIn = false;
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          targetName = pl.name;
          if (pl.songIds.includes(trackId)) {
            alreadyIn = true;
            return pl;
          }
          return { ...pl, songIds: [...pl.songIds, trackId] };
        })
      );
      if (track && targetName) {
        showToast(
          alreadyIn
            ? `"${track.title}" is already in ${targetName}`
            : `Added "${track.title}" to ${targetName}`
        );
      }
    },
    [showToast]
  );

  const removeTrackFromPlaylist = useCallback(
    (playlistId, trackId) => {
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId
            ? { ...pl, songIds: pl.songIds.filter((id) => id !== trackId) }
            : pl
        )
      );
      showToast("Removed track from playlist");
    },
    [showToast]
  );

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => {
      showToast(!prev ? "Shuffle enabled" : "Shuffle off");
      return !prev;
    });
  }, [showToast]);

  const cycleRepeatMode = useCallback(() => {
    setRepeatMode((prev) => {
      const next = prev === "off" ? "all" : prev === "all" ? "one" : "off";
      const label =
        next === "off"
          ? "Repeat off"
          : next === "all"
            ? "Repeating queue"
            : "Repeating current track";
      showToast(label);
      return next;
    });
  }, [showToast]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const openContextMenu = useCallback((event, track) => {
    event.preventDefault();
    event.stopPropagation();
    const x = Math.min(event.clientX, window.innerWidth - 250);
    const y = Math.min(event.clientY, window.innerHeight - 310);
    setContextMenu({
      x: Math.max(12, x),
      y: Math.max(12, y),
      track,
    });
  }, []);

  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  const resetAllData = useCallback(() => {
    clearPersistedState();
    setQueueIds(DEFAULT_QUEUE_IDS);
    setCurrentIndex(0);
    setLikedIds(["track-neon-pulse", "track-crimson-tide", "track-brass-lantern"]);
    setPlaylists(DEFAULT_PLAYLISTS);
    setRecentlyPlayedIds([]);
    setVolume(75);
    setIsMuted(false);
    setShuffle(false);
    setRepeatMode("off");
    setPlaybackRate(1);
    showToast("Reset library & queue to defaults");
  }, [showToast]);

  // Extract artwork palette for the Expanded Player without altering global website theme
  useEffect(() => {
    let active = true;
    if (!adaptiveTheme || !currentTrack?.cover) {
      return undefined;
    }

    if (!getCachedPalette(currentTrack.cover)) {
      extractPaletteFromImage(currentTrack.cover).then(() => {
        if (active) {
          setPaletteVersion((v) => v + 1);
        }
      });
    }

    return () => {
      active = false;
    };
  }, [adaptiveTheme, currentTrack]);

  const activeThemePalette = useMemo(() => {
    if (!adaptiveTheme || !currentTrack) return DEFAULT_PALETTE;
    return getCachedPalette(currentTrack.cover) || DEFAULT_PALETTE;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adaptiveTheme, currentTrack, paletteVersion]);

  // Persist state to localStorage
  useEffect(() => {
    savePersistedState({
      queueIds,
      currentIndex: safeIndex,
      currentTime: Math.floor(currentTime),
      volume,
      isMuted,
      shuffle,
      repeatMode,
      playbackRate,
      likedIds,
      playlists,
      recentlyPlayedIds,
      adaptiveTheme,
    });
  }, [
    queueIds,
    safeIndex,
    currentTime,
    volume,
    isMuted,
    shuffle,
    repeatMode,
    playbackRate,
    likedIds,
    playlists,
    recentlyPlayedIds,
    adaptiveTheme,
  ]);

  // Global Media Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (
        contextMenu ||
        isSettingsOpen ||
        document.querySelector(
          '[role="dialog"]:not(.expanded-player-overlay), [role="alertdialog"], [role="menu"]'
        )
      ) {
        return;
      }

      const isInteractiveControl = Boolean(
        target?.closest?.(
          'button, a[href], summary, [role="button"], [role="tab"], [role="switch"], [role="menuitem"], [role="slider"]'
        )
      );

      if (e.code === "Space") {
        if (isInteractiveControl) return;
        e.preventDefault();
        toggleAudio();
      } else if (e.key === "ArrowRight" && e.shiftKey) {
        e.preventDefault();
        playNext(false);
      } else if (e.key === "ArrowLeft" && e.shiftKey) {
        e.preventDefault();
        playPrevious();
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "l") {
        e.preventDefault();
        seek(currentTimeRef.current + 5);
      } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "j") {
        e.preventDefault();
        seek(currentTimeRef.current - 5);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setIsMuted(false);
        setVolume((v) => Math.min(100, v + 5));
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setVolume((v) => Math.max(0, v - 5));
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        toggleMute();
      } else if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        toggleShuffle();
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        cycleRepeatMode();
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        setIsExpandedPlayerOpen((v) => !v);
      } else if (e.key.toLowerCase() === "q") {
        e.preventDefault();
        setIsQueueOpen((v) => !v);
      } else if (e.key === "?" || (e.key === "/" && e.shiftKey)) {
        e.preventDefault();
        setIsSettingsOpen((v) => !v);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    contextMenu,
    isSettingsOpen,
    toggleAudio,
    playNext,
    playPrevious,
    seek,
    toggleMute,
    toggleShuffle,
    cycleRepeatMode,
  ]);

  // Close context menu on outside click
  useEffect(() => {
    if (!contextMenu) return;
    const handleClick = () => setContextMenu(null);
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [contextMenu]);

  const value = {
    audioRef,
    analyserRef,
    currentTrack,
    queueIds,
    queueTracks,
    currentIndex: safeIndex,
    isPlaying,
    isAudioLoading,
    audioError,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeatMode,
    playbackRate,
    likedIds,
    recentlyPlayedIds,
    playlists,
    adaptiveTheme,
    paletteVersion,
    activeThemePalette,
    searchQuery,
    isExpandedPlayerOpen,
    isQueueOpen,
    isSettingsOpen,
    contextMenu,
    toast,
    setVolume: (val) => {
      setIsMuted(false);
      setVolume(Math.max(0, Math.min(100, Number(val))));
    },
    setPlaybackRate,
    setAdaptiveTheme,
    setSearchQuery,
    setIsExpandedPlayerOpen,
    setIsQueueOpen,
    setIsSettingsOpen,
    playTrack,
    playQueueIndex,
    togglePlayPause: toggleAudio,
    play,
    pause,
    playNext: () => playNext(false),
    playPrevious,
    seek,
    toggleMute,
    toggleShuffle,
    cycleRepeatMode,
    addToQueue,
    playNextInQueue,
    removeFromQueue,
    reorderQueue,
    clearUpcomingQueue,
    toggleLike,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    openContextMenu,
    closeContextMenu,
    showToast,
    resetAllData,
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
    </MusicContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error("useMusic must be used within a MusicProvider");
  }
  return ctx;
}
