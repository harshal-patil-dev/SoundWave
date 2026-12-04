import { useMemo } from "react";
import { Broadcast, Queue, ListBullets, Article } from "@phosphor-icons/react";
import { useMusic } from "../../context/MusicContext";
import { getPodcastById } from "../../services/musicService";
import { formatTime } from "../../utils/formatTime";

function EpisodeInfoPanel({
  onOpenTranscript = null,
  onOpenQueue = null,
  onNavigateArtist = null,
  onNavigateCollection = null,
}) {
  const { currentTrack, currentTime, seek } = useMusic();

  const chapters = useMemo(() => {
    if (!Array.isArray(currentTrack?.chapters)) return [];
    return currentTrack.chapters
      .filter(
        (chapter) =>
          chapter &&
          typeof chapter.time === "number" &&
          Number.isFinite(chapter.time) &&
          chapter.time >= 0 &&
          typeof chapter.title === "string" &&
          chapter.title.trim().length > 0
      )
      .map((chapter) => ({
        time: chapter.time,
        title: chapter.title.trim(),
        description:
          typeof chapter.description === "string"
            ? chapter.description.trim()
            : "",
      }))
      .sort((a, b) => a.time - b.time);
  }, [currentTrack]);

  if (!currentTrack) {
    return (
      <div className="lyrics-empty">
        <p>Select a podcast episode to view episode info.</p>
      </div>
    );
  }

  const show = currentTrack.showId
    ? getPodcastById(currentTrack.showId)
    : null;
  const showTitle = currentTrack.album || show?.title || "Podcast Episode";
  const episodeDescription =
    currentTrack.description || show?.description || "";
  const sourceLabel = currentTrack.audioUrl
    ? "Local Podcast MP3"
    : "Procedural Web Audio WAV";

  let activeChapterIndex = -1;
  for (let i = 0; i < chapters.length; i++) {
    if (currentTime >= chapters[i].time) {
      activeChapterIndex = i;
    } else {
      break;
    }
  }

  return (
    <div
      className="expanded-details-panel episode-info-panel"
      aria-label="Podcast episode information"
    >
      <div className="expanded-details-card">
        <h4>Episode Details</h4>

        <dl className="expanded-details-grid">
          <div>
            <dt>Title</dt>
            <dd>{currentTrack.title}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd className="tabular-nums">
              {formatTime(currentTrack.duration)}
            </dd>
          </div>
          <div>
            <dt>Feed</dt>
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
            <dt>Show</dt>
            <dd>
              {onNavigateCollection ? (
                <button
                  type="button"
                  className="inline-link-btn strong-light"
                  onClick={onNavigateCollection}
                >
                  {showTitle}
                </button>
              ) : (
                showTitle
              )}
            </dd>
          </div>
          {currentTrack.assetId && (
            <div>
              <dt>Published</dt>
              <dd className="tabular-nums">{currentTrack.assetId}</dd>
            </div>
          )}
          <div>
            <dt>Audio Source</dt>
            <dd>{sourceLabel}</dd>
          </div>
        </dl>

        {episodeDescription && (
          <p className="expanded-details-summary">{episodeDescription}</p>
        )}

        {(onOpenTranscript || onNavigateCollection || onOpenQueue) && (
          <div className="expanded-details-actions">
            {onOpenTranscript && (
              <button
                type="button"
                className="expanded-ghost-btn"
                onClick={onOpenTranscript}
              >
                <Article size={16} weight="bold" />
                <span>View Transcript</span>
              </button>
            )}
            {onNavigateCollection && (
              <button
                type="button"
                className="expanded-ghost-btn"
                onClick={onNavigateCollection}
              >
                <Broadcast size={16} weight="bold" />
                <span>Open Show</span>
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

      <div className="expanded-details-card">
        <div className="episode-chapters-header">
          <h4>Chapters</h4>
          {chapters.length > 0 && (
            <span className="episode-chapters-count tabular-nums">
              {chapters.length}
            </span>
          )}
        </div>

        {chapters.length === 0 ? (
          <div className="expanded-details-note episode-chapters-empty">
            <ListBullets size={16} weight="bold" aria-hidden="true" />
            <p>No chapters available</p>
          </div>
        ) : (
          <div className="episode-chapters-list" role="list">
            {chapters.map((chapter, index) => {
              const isActive = index === activeChapterIndex;
              return (
                <button
                  key={`${chapter.time}-${index}`}
                  type="button"
                  role="listitem"
                  className={`episode-chapter-item ${isActive ? "active" : ""}`}
                  onClick={() => seek(chapter.time)}
                >
                  <span className="episode-chapter-time tabular-nums">
                    {formatTime(chapter.time)}
                  </span>
                  <span className="episode-chapter-body">
                    <span className="episode-chapter-title">
                      {chapter.title}
                    </span>
                    {chapter.description && (
                      <span className="episode-chapter-desc">
                        {chapter.description}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default EpisodeInfoPanel;
