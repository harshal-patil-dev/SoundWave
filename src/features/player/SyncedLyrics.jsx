import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Queue,
  Disc,
  ArrowsClockwise,
  ArrowCounterClockwise,
  MusicNotes,
  WarningCircle,
} from "@phosphor-icons/react";
import { useMusic } from "../../context/MusicContext";
import { getTrackSubtitle } from "../../services/musicService";
import {
  LYRICS_STATUS,
  getCachedTrackLyrics,
  getTrackTimedTextUrl,
  loadTrackLyrics,
} from "../../services/lyricsService";
import { findActiveLyricIndex } from "../../utils/lrcParser";
import { formatTime } from "../../utils/formatTime";
import Skeleton from "../../components/common/Skeleton";
import InstrumentalVisualizer from "./InstrumentalVisualizer";

const MANUAL_SCROLL_RESUME_MS = 5000;
const PROGRAMMATIC_SCROLL_WINDOW_MS = 700;
const LOADING_SKELETON_WIDTHS = ["72%", "58%", "84%", "64%", "78%", "52%"];

function getTrackLyricsKey(track, retryCount = 0) {
  if (!track?.id) return "";
  const url = getTrackTimedTextUrl(track);
  return `${track.id}::${url || "inline"}::${retryCount}`;
}

function findScrollContainer(element) {
  if (!element) return null;

  const tabBody = element.closest(".expanded-tab-body");
  if (tabBody) {
    const tabStyle = window.getComputedStyle(tabBody);
    const canScrollTabBody =
      (tabStyle.overflowY === "auto" || tabStyle.overflowY === "scroll") &&
      tabBody.scrollHeight > tabBody.clientHeight + 2;
    if (canScrollTabBody) {
      return tabBody;
    }
  }

  const overlay = element.closest(".expanded-player-overlay");
  if (overlay) {
    const overlayStyle = window.getComputedStyle(overlay);
    const canScrollOverlay =
      (overlayStyle.overflowY === "auto" || overlayStyle.overflowY === "scroll") &&
      overlay.scrollHeight > overlay.clientHeight + 2;
    if (canScrollOverlay) {
      return overlay;
    }
  }

  return tabBody || null;
}

function SongDetailsFallback({
  track,
  onOpenQueue,
  onNavigateArtist,
  onNavigateCollection,
}) {
  const sourceLabel = track.audioUrl
    ? "Local Royalty-Free MP3"
    : "Procedural Web Audio WAV";
  const subtitleText = getTrackSubtitle(track);

  return (
    <div className="expanded-details-card">
      <h4>Track Details</h4>
      <dl className="expanded-details-grid">
        <div>
          <dt>Title</dt>
          <dd>{track.title}</dd>
        </div>
        <div>
          <dt>Creator</dt>
          <dd>
            {onNavigateArtist ? (
              <button
                type="button"
                className="inline-link-btn strong-light"
                onClick={onNavigateArtist}
              >
                {track.artist}
              </button>
            ) : (
              track.artist
            )}
          </dd>
        </div>
        <div>
          <dt>Collection</dt>
          <dd>
            {onNavigateCollection ? (
              <button
                type="button"
                className="inline-link-btn strong-light"
                onClick={onNavigateCollection}
              >
                {track.album}
              </button>
            ) : (
              track.album
            )}
          </dd>
        </div>
        <div>
          <dt>Category</dt>
          <dd>{track.genre}</dd>
        </div>
        <div>
          <dt>Audio Source</dt>
          <dd>{sourceLabel}</dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd className="tabular-nums">{formatTime(track.duration)}</dd>
        </div>
      </dl>

      {subtitleText && (
        <p className="expanded-details-summary">{subtitleText}</p>
      )}

      {(onNavigateCollection || onOpenQueue) && (
        <div className="expanded-details-actions">
          {onNavigateCollection && (
            <button
              type="button"
              className="expanded-ghost-btn"
              onClick={onNavigateCollection}
            >
              <Disc size={16} weight="bold" />
              <span>Open Collection</span>
            </button>
          )}
          {onOpenQueue && (
            <button
              type="button"
              className="expanded-ghost-btn"
              onClick={onOpenQueue}
            >
              <Queue size={16} weight="bold" />
              <span>View Up Next Queue</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function SyncedLyrics({
  onOpenQueue = null,
  onNavigateArtist = null,
  onNavigateCollection = null,
}) {
  const { currentTrack, currentTime, seek } = useMusic();

  const [retryCount, setRetryCount] = useState(0);
  const [asyncResult, setAsyncResult] = useState(null);
  const [manualPauseTrackId, setManualPauseTrackId] = useState(null);

  const listRef = useRef(null);
  const activeLineRef = useRef(null);
  const programmaticScrollUntilRef = useRef(0);
  const resumeTimerRef = useRef(null);

  const trackId = currentTrack?.id || "";
  const trackKey = getTrackLyricsKey(currentTrack, retryCount);

  const immediateResult = useMemo(
    () => getCachedTrackLyrics(currentTrack),
    [currentTrack]
  );

  // Lazy load external LRC files when not synchronously cached or inline
  useEffect(() => {
    if (!currentTrack || immediateResult) {
      return undefined;
    }

    const controller = new AbortController();

    loadTrackLyrics(currentTrack, { signal: controller.signal }).then(
      (result) => {
        if (
          controller.signal.aborted ||
          result.status === LYRICS_STATUS.ABORTED
        ) {
          return;
        }
        setAsyncResult({
          trackKey,
          status: result.status,
          lines: result.lines || [],
          metadata: result.metadata || {},
          isInstrumental: Boolean(result.isInstrumental),
          source: result.source || null,
          error: result.error || null,
        });
      }
    );

    return () => {
      controller.abort();
    };
  }, [currentTrack, immediateResult, trackKey]);

  const lyricsState = useMemo(() => {
    if (!currentTrack) {
      return {
        status: LYRICS_STATUS.IDLE,
        lines: [],
        metadata: {},
        isInstrumental: false,
        error: null,
      };
    }

    if (immediateResult) {
      return immediateResult;
    }

    if (asyncResult && asyncResult.trackKey === trackKey) {
      return asyncResult;
    }

    return {
      status: LYRICS_STATUS.LOADING,
      lines: [],
      metadata: {},
      isInstrumental: false,
      error: null,
    };
  }, [currentTrack, immediateResult, asyncResult, trackKey]);

  const lines = lyricsState.lines;
  const activeIndex = useMemo(
    () => findActiveLyricIndex(lines, currentTime),
    [lines, currentTime]
  );

  const isAutoScrollPaused = Boolean(
    trackId && manualPauseTrackId === trackId
  );
  const isAutoScrollPausedRef = useRef(isAutoScrollPaused);

  useEffect(() => {
    isAutoScrollPausedRef.current = isAutoScrollPaused;
  }, [isAutoScrollPaused]);

  const clearResumeTimer = useCallback(() => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  const scrollLineIntoCenter = useCallback((lineEl, immediate = false) => {
    if (!lineEl) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const behavior = immediate || prefersReducedMotion ? "auto" : "smooth";
    programmaticScrollUntilRef.current =
      performance.now() +
      (behavior === "smooth" ? PROGRAMMATIC_SCROLL_WINDOW_MS : 120);

    const container = findScrollContainer(lineEl);
    if (container) {
      const containerRect = container.getBoundingClientRect();
      const lineRect = lineEl.getBoundingClientRect();
      const offsetWithinContainer =
        lineRect.top - containerRect.top + container.scrollTop;
      const targetTop = Math.max(
        0,
        offsetWithinContainer -
          container.clientHeight / 2 +
          lineEl.offsetHeight / 2
      );
      container.scrollTo({ top: targetTop, behavior });
      return;
    }

    lineEl.scrollIntoView({
      behavior,
      block: "center",
      inline: "nearest",
    });
  }, []);

  // Reset scroll to top on track start when before the first cue
  useEffect(() => {
    if (
      lyricsState.status !== LYRICS_STATUS.READY ||
      lines.length === 0 ||
      activeIndex >= 0 ||
      isAutoScrollPaused
    ) {
      return;
    }
    const container = findScrollContainer(listRef.current);
    if (container && container.scrollTop > 0) {
      programmaticScrollUntilRef.current = performance.now() + 120;
      container.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [lyricsState.status, lines.length, activeIndex, isAutoScrollPaused, trackId]);

  // Auto-scroll smoothly when the active line advances (unless paused by user)
  useEffect(() => {
    if (
      lyricsState.status !== LYRICS_STATUS.READY ||
      activeIndex < 0 ||
      isAutoScrollPaused ||
      !activeLineRef.current
    ) {
      return;
    }

    scrollLineIntoCenter(activeLineRef.current, false);
  }, [
    lyricsState.status,
    activeIndex,
    isAutoScrollPaused,
    trackId,
    scrollLineIntoCenter,
  ]);

  // Detect manual user scrolling inside the lyrics scroll container and pause auto-scroll temporarily
  useEffect(() => {
    if (lyricsState.status !== LYRICS_STATUS.READY || lines.length === 0) {
      clearResumeTimer();
      return undefined;
    }

    const container = findScrollContainer(listRef.current);
    if (!container) {
      return undefined;
    }

    const scheduleAutoResume = () => {
      clearResumeTimer();
      resumeTimerRef.current = setTimeout(() => {
        resumeTimerRef.current = null;
        setManualPauseTrackId((prev) => (prev === trackId ? null : prev));
      }, MANUAL_SCROLL_RESUME_MS);
    };

    const markUserInteraction = () => {
      programmaticScrollUntilRef.current = 0;
      if (isAutoScrollPausedRef.current) {
        scheduleAutoResume();
      }
    };

    const handleScroll = () => {
      if (performance.now() <= programmaticScrollUntilRef.current) {
        return;
      }
      setManualPauseTrackId(trackId);
      scheduleAutoResume();
    };

    container.addEventListener("wheel", markUserInteraction, { passive: true });
    container.addEventListener("touchmove", markUserInteraction, {
      passive: true,
    });
    container.addEventListener("pointerdown", markUserInteraction, {
      passive: true,
    });
    container.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      container.removeEventListener("wheel", markUserInteraction);
      container.removeEventListener("touchmove", markUserInteraction);
      container.removeEventListener("pointerdown", markUserInteraction);
      container.removeEventListener("scroll", handleScroll);
      clearResumeTimer();
    };
  }, [lyricsState.status, lines.length, trackId, clearResumeTimer]);

  const handleResumeSync = () => {
    clearResumeTimer();
    setManualPauseTrackId(null);
    if (activeLineRef.current) {
      scrollLineIntoCenter(activeLineRef.current, false);
    }
  };

  const handleLyricClick = (time) => {
    clearResumeTimer();
    setManualPauseTrackId(null);
    seek(time);
  };

  const handleRetry = () => {
    setAsyncResult(null);
    setRetryCount((c) => c + 1);
  };

  if (!currentTrack) {
    return (
      <div className="lyrics-empty">
        <p>Select a track to view synchronized lyrics.</p>
      </div>
    );
  }

  const isPodcast = currentTrack.type === "podcast";

  if (lyricsState.status === LYRICS_STATUS.LOADING) {
    return (
      <div
        className="lyrics-loading-panel"
        role="status"
        aria-live="polite"
        aria-label={
          isPodcast
            ? "Loading synchronized transcript"
            : "Loading synchronized lyrics"
        }
      >
        <div className="lyrics-skeleton-list" aria-hidden="true">
          {LOADING_SKELETON_WIDTHS.map((width, index) => (
            <div key={index} className="lyrics-skeleton-row">
              <Skeleton variant="text" theme="dark" width={width} height="18px" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (lyricsState.status === LYRICS_STATUS.ERROR) {
    return (
      <div className="expanded-details-panel">
        <div className="expanded-details-note lyrics-error-note" role="alert">
          <div className="lyrics-status-header">
            <WarningCircle size={18} weight="bold" aria-hidden="true" />
            <strong>
              {isPodcast ? "Unable to load transcript" : "Unable to load lyrics"}
            </strong>
          </div>
          <p>
            {lyricsState.error ||
              (isPodcast
                ? "An error occurred while loading transcript."
                : "An error occurred while loading lyrics.")}
          </p>
          <div className="lyrics-status-actions">
            <button
              type="button"
              className="expanded-ghost-btn"
              onClick={handleRetry}
            >
              <ArrowsClockwise size={15} weight="bold" />
              <span>Retry</span>
            </button>
          </div>
        </div>

        <SongDetailsFallback
          track={currentTrack}
          onOpenQueue={onOpenQueue}
          onNavigateArtist={onNavigateArtist}
          onNavigateCollection={onNavigateCollection}
        />
      </div>
    );
  }

  if (lyricsState.status === LYRICS_STATUS.READY && lyricsState.isInstrumental) {
    return <InstrumentalVisualizer />;
  }

  const hasLyricsSource =
    Boolean(getTrackTimedTextUrl(currentTrack)) ||
    (Array.isArray(currentTrack.lyrics) && currentTrack.lyrics.length > 0);

  if (
    lyricsState.status === LYRICS_STATUS.UNAVAILABLE ||
    (lyricsState.status === LYRICS_STATUS.READY && lines.length === 0)
  ) {
    const isEmptyConfiguredLyrics =
      hasLyricsSource &&
      (lyricsState.status === LYRICS_STATUS.UNAVAILABLE || lines.length === 0);

    return (
      <div className="expanded-details-panel">
        <div className="expanded-details-note lyrics-unavailable-note">
          <div className="lyrics-status-header">
            <MusicNotes size={17} weight="bold" aria-hidden="true" />
            <strong>
              {isEmptyConfiguredLyrics
                ? isPodcast
                  ? "No transcript found"
                  : "No lyrics found"
                : isPodcast
                  ? "Transcript unavailable"
                  : "Lyrics unavailable"}
            </strong>
          </div>
          <p>
            {isEmptyConfiguredLyrics
              ? isPodcast
                ? "This transcript file does not contain any synchronized segments."
                : "This lyrics file does not contain any synchronized lines."
              : isPodcast
                ? "Time-synced transcript is unavailable for this episode."
                : "Time-synced lyrics are unavailable for this audio file."}
          </p>
        </div>

        <SongDetailsFallback
          track={currentTrack}
          onOpenQueue={onOpenQueue}
          onNavigateArtist={onNavigateArtist}
          onNavigateCollection={onNavigateCollection}
        />
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      className={`synced-lyrics-list ${
        isPodcast ? "synced-lyrics-list--transcript" : ""
      }`.trim()}
      aria-label={isPodcast ? "Time-synced transcript" : "Time-synced lyrics"}
    >
      {isAutoScrollPaused && activeIndex >= 0 && (
        <div className="lyrics-resync-bar">
          <button
            type="button"
            className="lyrics-resync-btn"
            onClick={handleResumeSync}
          >
            <ArrowCounterClockwise size={14} weight="bold" aria-hidden="true" />
            <span>Sync to current line</span>
          </button>
        </div>
      )}

      {lines.map((line, index) => {
        const isActive = index === activeIndex;
        const isPast = activeIndex >= 0 && index < activeIndex;
        const isInstrumental = Boolean(line.isInstrumental || !line.text);
        const displayText = isInstrumental ? "♪ Instrumental" : line.text;

        return (
          <button
            key={`${line.time}-${index}`}
            ref={isActive ? activeLineRef : null}
            type="button"
            title={isInstrumental || isPodcast ? undefined : line.text}
            aria-current={isActive ? "true" : undefined}
            className={`lyric-line ${
              isPodcast ? "lyric-line--transcript" : ""
            } ${isActive ? "active" : ""} ${
              isPast ? "past" : ""
            } ${isInstrumental ? "instrumental" : ""}`.trim()}
            onClick={() => handleLyricClick(line.time)}
          >
            <span className="lyric-text">{displayText}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SyncedLyrics;
