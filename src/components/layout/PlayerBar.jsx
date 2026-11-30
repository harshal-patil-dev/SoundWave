import {
  SpeakerHigh,
  SpeakerSlash,
  Heart,
  Shuffle,
  Repeat,
  RepeatOnce,
  Queue,
  ArrowsOutSimple,
} from "@phosphor-icons/react";
import CoverImage from "../common/CoverImage";
import { useMusic } from "../../context/MusicContext";
import { formatTime } from "../../utils/formatTime";
import PlayerControls from "../../features/player/PlayerControls";

function PlayerBar() {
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
    shuffle,
    toggleShuffle,
    repeatMode,
    cycleRepeatMode,
    likedIds,
    toggleLike,
    isQueueOpen,
    setIsQueueOpen,
    setIsExpandedPlayerOpen,
  } = useMusic();

  const isLiked = currentTrack ? likedIds.includes(currentTrack.id) : false;
  const maxDuration = Math.max(duration || currentTrack?.duration || 0, 1);
  const clampedTime = currentTrack
    ? Math.min(Math.max(0, currentTime || 0), maxDuration)
    : 0;
  const progressPct = currentTrack
    ? Math.min(100, Math.max(0, (clampedTime / maxDuration) * 100))
    : 0;
  const volumePct = isMuted ? 0 : Math.min(100, Math.max(0, volume));

  return (
    <footer className="player-bar" aria-label="Persistent Audio Player">
      <input
        type="range"
        className="mobile-mini-progress"
        min={0}
        max={maxDuration}
        step={0.5}
        value={clampedTime}
        style={{ "--seek-pct": `${progressPct}%` }}
        disabled={!currentTrack}
        onChange={(event) => seek(Number(event.target.value))}
        aria-label="Track progress"
      />

      {/* Song Information — Click to open Expanded Player */}
      <div className="player-song-info">
        <button
          type="button"
          className="player-song-trigger"
          onClick={() => currentTrack && setIsExpandedPlayerOpen(true)}
          title="Open Expanded Player (F)"
        >
          <div className="song-thumbnail">
            <CoverImage
              src={currentTrack?.cover}
              alt={currentTrack?.title || "No song playing"}
              className={isPlaying ? "playing-thumb" : ""}
              loading="eager"
            />
          </div>

          <div className="player-song-meta">
            <h4 className="truncate-line">
              {currentTrack ? currentTrack.title : "No Song Playing"}
            </h4>
            {audioError ? (
              <p
                className="player-error-inline truncate-line"
                role="alert"
                title={audioError}
              >
                {audioError}
              </p>
            ) : isAudioLoading ? (
              <p
                className="player-loading-inline truncate-line"
                aria-live="polite"
              >
                <span className="inline-spinner" aria-hidden="true" />
                <span>{isPlaying ? "Buffering audio…" : "Loading audio…"}</span>
              </p>
            ) : (
              <p className="truncate-line">
                {currentTrack
                  ? `${currentTrack.artist} · ${
                      currentTrack.type === "podcast"
                        ? "Podcast"
                        : currentTrack.album
                    }`
                  : "Select a song or podcast"}
              </p>
            )}
          </div>
        </button>

        {audioError && (
          <button
            type="button"
            className="player-retry-btn"
            onClick={play}
            aria-label="Retry audio playback"
            title="Retry loading audio"
          >
            Retry
          </button>
        )}
      </div>

      {/* Playback Controls */}
      <PlayerControls />

      {/* Song Progress */}
      <div className="player-progress">
        <span className="tabular-nums">{formatTime(clampedTime)}</span>

        <input
          type="range"
          min={0}
          max={maxDuration}
          step={0.5}
          value={clampedTime}
          style={{ "--seek-pct": `${progressPct}%` }}
          disabled={!currentTrack}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label="Song progress"
        />

        <span className="tabular-nums">
          {formatTime(currentTrack ? maxDuration : 0)}
        </span>
      </div>

      {/* Extra Controls */}
      <div className="player-extra-controls">
        <div className="player-volume">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute" : "Mute"}
            title="Mute (M)"
          >
            {isMuted || volume === 0 ? (
              <SpeakerSlash size={19} />
            ) : (
              <SpeakerHigh size={19} weight="fill" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={volumePct}
            style={{ "--vol-pct": `${volumePct}%` }}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="Volume"
          />
        </div>

        <button
          type="button"
          className={`mobile-keep-btn ${isLiked ? "active-control liked" : ""}`}
          aria-label={isLiked ? "Remove favorite" : "Add favorite"}
          onClick={() => currentTrack && toggleLike(currentTrack.id)}
          title="Favorite"
        >
          <Heart size={20} weight={isLiked ? "fill" : "regular"} />
        </button>

        <button
          type="button"
          className={shuffle ? "active-control" : ""}
          aria-label="Shuffle"
          aria-pressed={shuffle}
          onClick={toggleShuffle}
          title="Shuffle (S)"
        >
          <Shuffle size={19} weight={shuffle ? "bold" : "regular"} />
        </button>

        <button
          type="button"
          className={repeatMode !== "off" ? "active-control" : ""}
          aria-label={`Repeat: ${repeatMode}`}
          onClick={cycleRepeatMode}
          title={`Repeat: ${repeatMode} (R)`}
        >
          {repeatMode === "one" ? (
            <RepeatOnce size={19} weight="bold" />
          ) : (
            <Repeat
              size={19}
              weight={repeatMode === "all" ? "bold" : "regular"}
            />
          )}
        </button>

        <button
          type="button"
          className={isQueueOpen ? "active-control" : ""}
          aria-label="Toggle Queue"
          onClick={() => setIsQueueOpen(!isQueueOpen)}
          title="Up Next Queue (Q)"
        >
          <Queue size={19} weight={isQueueOpen ? "fill" : "regular"} />
        </button>

        <button
          type="button"
          className="mobile-keep-btn"
          aria-label="Expand Player"
          onClick={() => currentTrack && setIsExpandedPlayerOpen(true)}
          title="Expanded Player, Visualizer & Lyrics (F)"
        >
          <ArrowsOutSimple size={19} weight="bold" />
        </button>
      </div>
    </footer>
  );
}

export default PlayerBar;
