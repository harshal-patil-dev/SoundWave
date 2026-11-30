import {
  SkipBack,
  Play,
  Pause,
  SkipForward,
  Shuffle,
  Repeat,
  RepeatOnce,
} from "@phosphor-icons/react";
import { useMusic } from "../../context/MusicContext";

function PlayerControls({ showModes = false }) {
  const {
    isPlaying,
    isAudioLoading,
    togglePlayPause,
    playNext,
    playPrevious,
    shuffle,
    toggleShuffle,
    repeatMode,
    cycleRepeatMode,
  } = useMusic();

  return (
    <div className="player-controls">
      {showModes && (
        <button
          type="button"
          className={`mode-btn ${shuffle ? "active" : ""}`}
          aria-label="Toggle shuffle"
          aria-pressed={shuffle}
          onClick={toggleShuffle}
          title="Shuffle (S)"
        >
          <Shuffle size={19} weight={shuffle ? "bold" : "regular"} />
        </button>
      )}

      <button
        type="button"
        aria-label="Previous song"
        onClick={playPrevious}
        title="Previous (Shift + Left)"
      >
        <SkipBack size={20} weight="fill" />
      </button>

      <button
        type="button"
        className={`play-btn ${isAudioLoading ? "is-loading" : ""}`}
        aria-label={isPlaying ? "Pause" : "Play"}
        aria-busy={isAudioLoading}
        onClick={togglePlayPause}
        title={isAudioLoading ? (isPlaying ? "Buffering audio…" : "Loading audio…") : "Play / Pause (Space)"}
      >
        {isPlaying ? (
          <Pause size={21} weight="fill" />
        ) : (
          <Play size={21} weight="fill" />
        )}
      </button>

      <button
        type="button"
        aria-label="Next song"
        onClick={playNext}
        title="Next (Shift + Right)"
      >
        <SkipForward size={20} weight="fill" />
      </button>

      {showModes && (
        <button
          type="button"
          className={`mode-btn ${repeatMode !== "off" ? "active" : ""}`}
          aria-label={`Repeat mode: ${repeatMode}`}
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
      )}
    </div>
  );
}

export default PlayerControls;
