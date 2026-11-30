import { useEffect, useRef } from "react";
import { Queue, Disc } from "@phosphor-icons/react";
import { useMusic } from "../../context/MusicContext";
import { getTrackSubtitle } from "../../services/musicService";
import { formatTime } from "../../utils/formatTime";

function SyncedLyrics({
  onOpenQueue = null,
  onNavigateArtist = null,
  onNavigateCollection = null,
}) {
  const { currentTrack, currentTime, seek } = useMusic();
  const activeRef = useRef(null);
  const lyrics = currentTrack?.lyrics || [];

  let activeIndex = -1;
  for (let i = 0; i < lyrics.length; i++) {
    if (currentTime >= lyrics[i].time) {
      activeIndex = i;
    } else {
      break;
    }
  }

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeIndex, currentTrack?.id]);

  if (!currentTrack) {
    return (
      <div className="lyrics-empty">
        <p>Select a track to view playback details.</p>
      </div>
    );
  }

  if (lyrics.length === 0) {
    const sourceLabel = currentTrack.audioUrl
      ? currentTrack.type === "podcast"
        ? "Local Podcast MP3"
        : "Local Royalty-Free MP3"
      : "Procedural Web Audio WAV";
    const subtitleText = getTrackSubtitle(currentTrack);

    return (
      <div className="expanded-details-panel">
        <div className="expanded-details-note">
          <p>
            {currentTrack.type === "podcast"
              ? "Verified chapter markers are unavailable for this podcast episode."
              : "Time-synced lyrics are unavailable for this audio file."}
          </p>
        </div>

        <div className="expanded-details-card">
          <h4>Track Details</h4>
          <dl className="expanded-details-grid">
            <div>
              <dt>Title</dt>
              <dd>{currentTrack.title}</dd>
            </div>
            <div>
              <dt>{currentTrack.type === "podcast" ? "Feed" : "Creator"}</dt>
              <dd>
                {onNavigateArtist ? (
                  <button
                    type="button"
                    className="inline-link-btn strong-light"
                    onClick={onNavigateArtist}
                  >
                    {currentTrack.artist}
                  </button>
                ) : (
                  currentTrack.artist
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
                    {currentTrack.album}
                  </button>
                ) : (
                  currentTrack.album
                )}
              </dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{currentTrack.genre}</dd>
            </div>
            <div>
              <dt>Audio Source</dt>
              <dd>{sourceLabel}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd className="tabular-nums">
                {formatTime(currentTrack.duration)}
              </dd>
            </div>
          </dl>

          {subtitleText && (
            <p className="expanded-details-summary">{subtitleText}</p>
          )}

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
        </div>
      </div>
    );
  }

  return (
    <div className="synced-lyrics-list" aria-label="Time-synced lyrics">
      <p className="lyrics-hint">
        {currentTrack.type === "podcast"
          ? "Click any chapter marker to jump directly to that moment."
          : "Click any lyric line to seek to that timestamp."}
      </p>
      {lyrics.map((line, index) => {
        const isActive = index === activeIndex;
        const isPast = index < activeIndex;
        return (
          <button
            key={`${line.time}-${index}`}
            ref={isActive ? activeRef : null}
            type="button"
            className={`lyric-line ${isActive ? "active" : ""} ${
              isPast ? "past" : ""
            }`}
            onClick={() => seek(line.time)}
          >
            <span className="lyric-time tabular-nums">
              {formatTime(line.time)}
            </span>
            <span className="lyric-text">{line.text}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SyncedLyrics;
