import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  CaretDown,
  Heart,
  SpeakerHigh,
  SpeakerSlash,
  DotsThree,
  Queue,
  MusicNotes,
  Broadcast,
  Article,
} from "@phosphor-icons/react";
import { useMusic } from "../../context/MusicContext";
import { useDialogAccessibility } from "../../hooks/useDialogAccessibility";
import {
  DEFAULT_PALETTE,
  getExpandedPlayerThemeStyle,
} from "../../utils/colorTheme";
import { formatTime } from "../../utils/formatTime";
import PlayerControls from "./PlayerControls";
import AudioVisualizer from "./AudioVisualizer";
import SyncedLyrics from "./SyncedLyrics";
import EpisodeInfoPanel from "./EpisodeInfoPanel";
import QueuePanel from "./QueuePanel";
import CoverImage from "../../components/common/CoverImage";

const SPEEDS = [1, 1.25, 1.5, 2];

function ExpandedPlayer() {
  const navigate = useNavigate();
  const {
    currentTrack,
    isPlaying,
    isAudioLoading,
    audioError,
    play,
    currentTime,
    duration,
    seek,
    volume,
    isMuted,
    setVolume,
    toggleMute,
    playbackRate,
    setPlaybackRate,
    likedIds,
    toggleLike,
    adaptiveTheme,
    activeThemePalette,
    isExpandedPlayerOpen,
    setIsExpandedPlayerOpen,
    openContextMenu,
  } = useMusic();

  const [activeTab, setActiveTab] = useState("lyrics"); // 'lyrics' | 'queue'
  const overlayRef = useRef(null);
  const isVisible = Boolean(isExpandedPlayerOpen && currentTrack);

  useDialogAccessibility({
    isOpen: isVisible,
    containerRef: overlayRef,
    onClose: () => setIsExpandedPlayerOpen(false),
    lockScroll: true,
  });

  if (!isVisible) return null;

  const isLiked = likedIds.includes(currentTrack.id);
  const progressMax = Math.max(duration || currentTrack.duration || 1, 1);
  const clampedTime = Math.min(currentTime, progressMax);
  const progressPct = Math.min(
    100,
    Math.max(0, (clampedTime / progressMax) * 100)
  );
  const volumePct = isMuted ? 0 : Math.min(100, Math.max(0, volume));

  const handleGoToArtist = () => {
    setIsExpandedPlayerOpen(false);
    if (currentTrack.type === "podcast" && currentTrack.showId) {
      navigate(`/podcast/${currentTrack.showId}`);
    } else if (currentTrack.artistId) {
      navigate(`/artist/${currentTrack.artistId}`);
    }
  };

  const handleGoToAlbum = () => {
    setIsExpandedPlayerOpen(false);
    if (currentTrack.type === "podcast" && currentTrack.showId) {
      navigate(`/podcast/${currentTrack.showId}`);
    } else if (currentTrack.albumId) {
      navigate(`/album/${currentTrack.albumId}`);
    }
  };

  const collectionLabel =
    currentTrack.album ||
    (currentTrack.type === "podcast" ? "Podcast Episode" : "Royalty-Free");

  const overlayThemeStyle = getExpandedPlayerThemeStyle(
    adaptiveTheme ? activeThemePalette : DEFAULT_PALETTE
  );

  return createPortal(
    <div
      ref={overlayRef}
      className="expanded-player-overlay"
      style={overlayThemeStyle}
      role="dialog"
      aria-modal="true"
      aria-label="Now Playing"
      tabIndex={-1}
    >
      <div className="expanded-player-shell">
        <div className="expanded-player-topbar">
          <button
            type="button"
            className="expanded-collapse-btn"
            onClick={() => setIsExpandedPlayerOpen(false)}
            aria-label="Collapse to mini player"
          >
            <CaretDown size={18} weight="bold" />
            <span>Mini Player</span>
          </button>

          <div className="expanded-now-label">
            {isAudioLoading && !audioError ? (
              <span className="expanded-loading-pill" aria-live="polite">
                <span className="inline-spinner" aria-hidden="true" />
                {isPlaying ? "Buffering audio…" : "Loading audio…"}
              </span>
            ) : (
              <span className="expanded-status-kicker">
                {currentTrack.type === "podcast"
                  ? "Podcast Episode"
                  : "Now Playing"}
              </span>
            )}
          </div>

          <div className="expanded-top-actions">
            <div
              className="speed-control expanded-speed-control"
              role="group"
              aria-label="Playback speed"
            >
              {SPEEDS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  className={playbackRate === spd ? "active" : ""}
                  onClick={() => setPlaybackRate(spd)}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="expanded-player-grid">
          {/* Left Column: Full-Background Artwork Card + Unified Controls */}
          <section
            className={`expanded-left-col ${isPlaying ? "playing" : ""}`}
            aria-label="Track artwork and playback controls"
          >
            <div className="expanded-card-bg" aria-hidden="true">
              <CoverImage
                src={currentTrack.cover}
                className="expanded-card-art"
                loading="eager"
                skeletonTheme="dark"
                ariaHidden
              />
              <div className="expanded-card-scrim" />
            </div>

            <div className="expanded-card-content">
              {/* Top Area: Collection Label + Favorite & More Actions */}
              <div className="expanded-card-top">
                <button
                  type="button"
                  className="expanded-collection-pill"
                  onClick={handleGoToAlbum}
                  title={collectionLabel}
                >
                  {collectionLabel}
                </button>

                <div className="expanded-quick-btns">
                  <button
                    type="button"
                    className={`icon-pill-btn ${isLiked ? "liked" : ""}`}
                    onClick={() => toggleLike(currentTrack.id)}
                    aria-label={isLiked ? "Unlike" : "Like"}
                    title="Favorite"
                  >
                    <Heart size={18} weight={isLiked ? "fill" : "regular"} />
                  </button>
                  <button
                    type="button"
                    className="icon-pill-btn"
                    onClick={(e) => openContextMenu(e, currentTrack)}
                    aria-label="More options"
                    title="Add to playlist or queue"
                  >
                    <DotsThree size={20} weight="bold" />
                  </button>
                </div>
              </div>

              {/* Middle Metadata + Bottom Playback Panel */}
              <div className="expanded-left-lower">
                {/* 1. Track title & creator metadata */}
                <div className="expanded-track-titles">
                  <h2 title={currentTrack.title}>{currentTrack.title}</h2>
                  <p className="expanded-track-creator">
                    <button
                      type="button"
                      className="inline-link-btn"
                      onClick={handleGoToArtist}
                    >
                      {currentTrack.artist}
                    </button>
                  </p>
                </div>

                {audioError && (
                  <div className="player-error-banner" role="alert">
                    <span>{audioError}</span>
                    <button
                      type="button"
                      className="player-retry-btn"
                      onClick={play}
                    >
                      Retry
                    </button>
                  </div>
                )}

                <div className="expanded-controls-stack">
                  {/* 2. Playback controls row: Shuffle | Previous | Play/Pause | Next | Repeat */}
                  <div className="expanded-controls-row">
                    <PlayerControls showModes />
                  </div>

                  {/* 3. Progress/seek bar directly below playback controls */}
                  <div className="expanded-seek-block">
                    <input
                      type="range"
                      min={0}
                      max={progressMax}
                      step={0.5}
                      value={clampedTime}
                      style={{ "--seek-pct": `${progressPct}%` }}
                      onChange={(e) => seek(Number(e.target.value))}
                      aria-label="Seek timeline"
                    />
                    <div className="expanded-seek-times">
                      <span className="tabular-nums">
                        {formatTime(clampedTime)}
                      </span>
                      <span className="tabular-nums">
                        -{formatTime(Math.max(0, progressMax - clampedTime))}
                      </span>
                    </div>
                  </div>

                  {/* 4. Compact utility row: Volume + Live Visualizer */}
                  <div className="expanded-bottom-tools">
                    <div className="expanded-volume-box">
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={isMuted ? "Unmute" : "Mute"}
                      >
                        {isMuted || volume === 0 ? (
                          <SpeakerSlash size={17} />
                        ) : (
                          <SpeakerHigh size={17} weight="fill" />
                        )}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={volumePct}
                        style={{ "--vol-pct": `${volumePct}%` }}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        aria-label="Volume"
                      />
                    </div>

                    <div
                      className="expanded-compact-viz"
                      title={isPlaying ? "Live audio spectrum" : "Audio paused"}
                    >
                      <AudioVisualizer compact />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Right Column: Lyrics / Transcript + Episode Info + Up Next Queue */}
          <section
            className="expanded-right-col"
            aria-label={
              currentTrack.type === "podcast"
                ? "Transcript, episode info, and queue"
                : "Lyrics and queue"
            }
          >
            {(() => {
              const isPodcast = currentTrack.type === "podcast";
              const resolvedTab =
                !isPodcast && activeTab === "info" ? "lyrics" : activeTab;

              return (
                <>
                  <div
                    className={`expanded-tabs ${
                      isPodcast ? "expanded-tabs--three" : ""
                    }`.trim()}
                    role="tablist"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={resolvedTab === "lyrics"}
                      className={resolvedTab === "lyrics" ? "active" : ""}
                      onClick={() => setActiveTab("lyrics")}
                    >
                      {isPodcast ? (
                        <Article size={17} weight="bold" />
                      ) : (
                        <MusicNotes size={17} weight="bold" />
                      )}
                      <span>{isPodcast ? "Transcript" : "Synced Lyrics"}</span>
                    </button>

                    {isPodcast && (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={resolvedTab === "info"}
                        className={resolvedTab === "info" ? "active" : ""}
                        onClick={() => setActiveTab("info")}
                      >
                        <Broadcast size={17} weight="bold" />
                        <span>Episode Info</span>
                      </button>
                    )}

                    <button
                      type="button"
                      role="tab"
                      aria-selected={resolvedTab === "queue"}
                      className={resolvedTab === "queue" ? "active" : ""}
                      onClick={() => setActiveTab("queue")}
                    >
                      <Queue size={17} weight="bold" />
                      <span>Up Next Queue</span>
                    </button>
                  </div>

                  <div className="expanded-tab-body">
                    {resolvedTab === "lyrics" ? (
                      <SyncedLyrics
                        onOpenQueue={() => setActiveTab("queue")}
                        onNavigateArtist={handleGoToArtist}
                        onNavigateCollection={handleGoToAlbum}
                      />
                    ) : resolvedTab === "info" && isPodcast ? (
                      <EpisodeInfoPanel
                        onOpenTranscript={() => setActiveTab("lyrics")}
                        onOpenQueue={() => setActiveTab("queue")}
                        onNavigateArtist={handleGoToArtist}
                        onNavigateCollection={handleGoToAlbum}
                      />
                    ) : (
                      <QueuePanel />
                    )}
                  </div>
                </>
              );
            })()}
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default ExpandedPlayer;
