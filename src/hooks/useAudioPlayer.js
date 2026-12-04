import { useEffect, useRef, useState, useCallback } from "react";
import { getOrCreateTrackAudioUrl } from "../utils/audioSynth";

function resolveAudioSource(track) {
  const customUrl =
    typeof track?.audioUrl === "string" ? track.audioUrl.trim() : "";
  if (customUrl) {
    return {
      url: customUrl,
      isCustomUrl: true,
      isCrossOriginHttp: /^https?:\/\//i.test(customUrl),
    };
  }
  return {
    url: getOrCreateTrackAudioUrl(track),
    isCustomUrl: false,
    isCrossOriginHttp: false,
  };
}

function assignAudioSource(audio, source) {
  if (!audio || !source?.url) return;
  if (source.isCrossOriginHttp) {
    audio.crossOrigin = "anonymous";
  } else {
    audio.removeAttribute("crossorigin");
  }
  audio.src = source.url;
}

export function useAudioPlayer({
  currentTrack,
  initialTime = 0,
  volume = 75,
  isMuted = false,
  playbackRate = 1,
  repeatMode = "off",
  onTrackEnded,
  onNext,
  onPrevious,
  onPlaybackError,
  onPlaybackStart,
}) {
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const activeTrackIdRef = useRef(null);
  const pendingSeekRef = useRef(initialTime || 0);
  const shouldAutoPlayRef = useRef(false);
  const currentTrackRef = useRef(currentTrack);
  const playbackRateRef = useRef(playbackRate);
  const onPlaybackErrorRef = useRef(onPlaybackError);
  const onPlaybackStartRef = useRef(onPlaybackStart);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [audioError, setAudioError] = useState(null);
  const [currentTime, setCurrentTime] = useState(initialTime || 0);
  const [duration, setDuration] = useState(currentTrack?.duration || 0);

  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  useEffect(() => {
    playbackRateRef.current = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    onPlaybackErrorRef.current = onPlaybackError;
  }, [onPlaybackError]);

  useEffect(() => {
    onPlaybackStartRef.current = onPlaybackStart;
  }, [onPlaybackStart]);

  const getAudioElement = useCallback(() => {
    if (audioRef.current == null && typeof Audio !== "undefined") {
      const el = new Audio();
      el.preload = "auto";
      el.playsInline = true;
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  // Initialize and resume Web Audio graph without blocking synchronous audio.play() on iOS Safari
  const ensureAudioGraph = useCallback(() => {
    const audio = getAudioElement();
    if (!audio) return;

    try {
      if (!audioCtxRef.current) {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.72;
        analyser.minDecibels = -85;
        analyser.maxDecibels = -18;

        const source = ctx.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(ctx.destination);

        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
        sourceNodeRef.current = source;
      }

      if (
        audioCtxRef.current.state === "suspended" ||
        audioCtxRef.current.state === "interrupted"
      ) {
        audioCtxRef.current.resume().catch(() => {});
      }
    } catch {
      // Fallback gracefully if Web Audio is unavailable or blocked
    }
  }, [getAudioElement]);

  // Clean up audio element and AudioContext on unmount
  useEffect(() => {
    return () => {
      const audio = audioRef.current;
      if (audio) {
        try {
          audio.pause();
          audio.removeAttribute("src");
          audio.load();
        } catch {
          // Ignore teardown errors
        }
        audioRef.current = null;
      }
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch {
          // Ignore disconnect errors
        }
        sourceNodeRef.current = null;
      }
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch {
          // Ignore disconnect errors
        }
        analyserRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      activeTrackIdRef.current = null;
    };
  }, []);

  // Load new track when currentTrack.id changes
  useEffect(() => {
    const audio = getAudioElement();
    if (!audio || !currentTrack) return;

    if (activeTrackIdRef.current !== currentTrack.id) {
      const isInitialMount = activeTrackIdRef.current === null;
      activeTrackIdRef.current = currentTrack.id;

      const source = resolveAudioSource(currentTrack);
      setAudioError(null);
      setIsLoading(true);
      assignAudioSource(audio, source);

      const rate = playbackRateRef.current || 1;
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;
      setDuration(currentTrack.duration || 0);

      if (isInitialMount && pendingSeekRef.current > 0) {
        const fallbackDur = currentTrack.duration || 48;
        const restorePos = Math.min(
          pendingSeekRef.current,
          Math.max(0, fallbackDur - 1)
        );
        setCurrentTime(restorePos);
        if (audio.readyState >= 1) {
          audio.currentTime = restorePos;
          pendingSeekRef.current = 0;
        }
      } else {
        pendingSeekRef.current = 0;
        audio.currentTime = 0;
        setCurrentTime(0);
      }

      if (shouldAutoPlayRef.current) {
        ensureAudioGraph();
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch((err) => {
            if (err?.name === "AbortError") return;
            shouldAutoPlayRef.current = false;
            setIsPlaying(false);
            setIsLoading(false);
            if (err?.name === "NotAllowedError") {
              onPlaybackErrorRef.current?.(
                "Tap Play to start audio playback in this browser.",
                currentTrack
              );
            }
          });
        }
      }
    }
  }, [currentTrack, ensureAudioGraph, getAudioElement]);

  // Keep volume & mute synchronized (iOS Safari treats audio.volume as read-only)
  useEffect(() => {
    const audio = getAudioElement();
    if (!audio) return;
    audio.muted = Boolean(isMuted);
    try {
      audio.volume = isMuted ? 0 : Math.max(0, Math.min(1, volume / 100));
    } catch {
      // Ignore read-only volume assignment on restricted mobile browsers
    }
  }, [volume, isMuted, getAudioElement]);

  // Keep playbackRate synchronized
  useEffect(() => {
    const audio = getAudioElement();
    if (!audio) return;
    audio.defaultPlaybackRate = playbackRate;
    audio.playbackRate = playbackRate;
  }, [playbackRate, getAudioElement]);

  // Audio event listeners
  useEffect(() => {
    const audio = getAudioElement();
    if (!audio) return;

    const handleLoadStart = () => {
      setIsLoading(true);
      setAudioError(null);
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    const handleWaiting = () => {
      setIsLoading(true);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handleDurationSync = () => {
      const rate = playbackRateRef.current || 1;
      if (audio.playbackRate !== rate) {
        audio.defaultPlaybackRate = rate;
        audio.playbackRate = rate;
      }
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
        if (pendingSeekRef.current > 0) {
          const restorePos = Math.min(
            pendingSeekRef.current,
            Math.max(0, audio.duration - 1)
          );
          audio.currentTime = restorePos;
          setCurrentTime(restorePos);
          pendingSeekRef.current = 0;
        }
      }
    };

    const handlePlay = () => {
      ensureAudioGraph();
      const rate = playbackRateRef.current || 1;
      if (audio.playbackRate !== rate) {
        audio.playbackRate = rate;
      }
      setIsPlaying(true);
      setIsLoading(false);
      setAudioError(null);
      if (currentTrackRef.current?.id) {
        onPlaybackStartRef.current?.(currentTrackRef.current.id);
      }
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      if (repeatMode === "one") {
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => setIsPlaying(false));
        }
      } else {
        onTrackEnded?.();
      }
    };

    const handleError = () => {
      shouldAutoPlayRef.current = false;
      setIsPlaying(false);
      setIsLoading(false);
      const track = currentTrackRef.current;
      const msg = track
        ? `Unable to play "${track.title}" — audio file not found or unsupported.`
        : "Unable to play audio source.";
      setAudioError(msg);
      onPlaybackErrorRef.current?.(msg, track);
    };

    audio.addEventListener("loadstart", handleLoadStart);
    audio.addEventListener("loadeddata", handleCanPlay);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("playing", handleCanPlay);
    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleDurationSync);
    audio.addEventListener("durationchange", handleDurationSync);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("loadstart", handleLoadStart);
      audio.removeEventListener("loadeddata", handleCanPlay);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("playing", handleCanPlay);
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleDurationSync);
      audio.removeEventListener("durationchange", handleDurationSync);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, [repeatMode, onTrackEnded, getAudioElement, ensureAudioGraph]);

  const play = useCallback(async () => {
    const audio = getAudioElement();
    if (!audio || !currentTrack) return;
    shouldAutoPlayRef.current = true;
    setAudioError(null);
    ensureAudioGraph();

    if (!audio.src || audio.error) {
      const source = resolveAudioSource(currentTrack);
      assignAudioSource(audio, source);
      audio.load();
    }

    const rate = playbackRateRef.current || 1;
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;

    try {
      await audio.play();
      setIsPlaying(true);
      setIsLoading(false);
    } catch (err) {
      if (err?.name === "AbortError") return;
      shouldAutoPlayRef.current = false;
      setIsPlaying(false);
      setIsLoading(false);
      const msg =
        err?.name === "NotAllowedError"
          ? `Browser blocked autoplay for "${currentTrack.title}". Tap Play to listen.`
          : `Unable to play "${currentTrack.title}" — audio source failed to load.`;
      setAudioError(msg);
      onPlaybackErrorRef.current?.(msg, currentTrack);
    }
  }, [currentTrack, ensureAudioGraph, getAudioElement]);

  const pause = useCallback(() => {
    const audio = getAudioElement();
    if (!audio) return;
    shouldAutoPlayRef.current = false;
    audio.pause();
    setIsPlaying(false);
  }, [getAudioElement]);

  const toggle = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const seek = useCallback(
    (timeInSeconds) => {
      const audio = getAudioElement();
      if (!audio || audio.error) return;
      if (!audio.paused) {
        ensureAudioGraph();
      }
      const maxDur =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : duration || currentTrackRef.current?.duration || 0;
      const clamped = Math.max(0, Math.min(maxDur, timeInSeconds));
      if (audio.readyState < 1) {
        pendingSeekRef.current = clamped;
      } else {
        audio.currentTime = clamped;
      }
      setCurrentTime(clamped);
    },
    [duration, getAudioElement, ensureAudioGraph]
  );

  const requestAutoPlayNext = useCallback(() => {
    shouldAutoPlayRef.current = true;
    ensureAudioGraph();
  }, [ensureAudioGraph]);

  // Media Session API integration
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return undefined;
    }
    if (currentTrack && typeof MediaMetadata !== "undefined") {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: currentTrack.title,
          artist: currentTrack.artist,
          album: currentTrack.album,
          artwork: currentTrack.cover
            ? [{ src: currentTrack.cover, sizes: "512x512" }]
            : [],
        });
      } catch {
        // Ignore unsupported artwork metadata
      }
    }

    const safeSetHandler = (action, handler) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Action unsupported
      }
    };

    safeSetHandler("play", play);
    safeSetHandler("pause", pause);
    safeSetHandler("previoustrack", onPrevious || null);
    safeSetHandler("nexttrack", onNext || null);
    safeSetHandler("seekto", (details) => {
      if (typeof details.seekTime === "number") {
        const audio = getAudioElement();
        if (
          details.fastSeek &&
          audio &&
          typeof audio.fastSeek === "function" &&
          audio.readyState >= 1
        ) {
          audio.fastSeek(details.seekTime);
          setCurrentTime(details.seekTime);
        } else {
          seek(details.seekTime);
        }
      }
    });

    return () => {
      safeSetHandler("play", null);
      safeSetHandler("pause", null);
      safeSetHandler("previoustrack", null);
      safeSetHandler("nexttrack", null);
      safeSetHandler("seekto", null);
    };
  }, [currentTrack, play, pause, seek, onNext, onPrevious, getAudioElement]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }
    try {
      navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
      if (
        typeof navigator.mediaSession.setPositionState === "function" &&
        Number.isFinite(duration) &&
        duration > 0
      ) {
        navigator.mediaSession.setPositionState({
          duration,
          playbackRate: playbackRate || 1,
          position: Math.max(0, Math.min(duration, currentTime || 0)),
        });
      }
    } catch {
      // Ignore Media Session state errors in unsupported browsers
    }
  }, [isPlaying, duration, currentTime, playbackRate]);

  return {
    audioRef,
    analyserRef,
    isPlaying,
    isLoading,
    audioError,
    currentTime,
    duration,
    play,
    pause,
    toggle,
    seek,
    requestAutoPlayNext,
  };
}
