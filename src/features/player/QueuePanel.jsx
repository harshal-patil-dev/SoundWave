import { useState } from "react";
import {
  DotsSixVertical,
  Play,
  Trash,
  ArrowUp,
  ArrowDown,
} from "@phosphor-icons/react";
import CoverImage from "../../components/common/CoverImage";
import { useMusic } from "../../context/MusicContext";
import { formatTime } from "../../utils/formatTime";

function QueuePanel() {
  const {
    queueTracks,
    currentIndex,
    isPlaying,
    playQueueIndex,
    removeFromQueue,
    reorderQueue,
    clearUpcomingQueue,
  } = useMusic();

  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  if (queueTracks.length === 0) {
    return (
      <div className="queue-empty">
        <h4>Your queue is empty</h4>
        <p>Pick any song or podcast episode to start listening.</p>
      </div>
    );
  }

  const handleDragStart = (e, index) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (overIndex !== index) {
      setOverIndex(index);
    }
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    const from =
      dragIndex !== null
        ? dragIndex
        : Number(e.dataTransfer.getData("text/plain"));
    if (Number.isInteger(from) && from !== dropIndex) {
      reorderQueue(from, dropIndex);
    }
    setDragIndex(null);
    setOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <div className="queue-panel">
      <div className="queue-panel-header">
        <span>
          {queueTracks.length} {queueTracks.length === 1 ? "track" : "tracks"} · Drag
          to reorder
        </span>
        {queueTracks.length > 1 && (
          <button
            type="button"
            className="queue-clear-btn"
            onClick={clearUpcomingQueue}
          >
            Clear upcoming
          </button>
        )}
      </div>

      <div className="queue-list">
        {queueTracks.map((track, index) => {
          const isCurrent = index === currentIndex;
          const isDragging = index === dragIndex;
          const isDropTarget = index === overIndex && dragIndex !== index;

          return (
            <div
              key={`${track.id}-${index}`}
              className={`queue-item ${isCurrent ? "current" : ""} ${
                isDragging ? "dragging" : ""
              } ${isDropTarget ? "drop-target" : ""}`}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
            >
              <span className="queue-drag-handle" title="Drag to reorder">
                <DotsSixVertical size={18} weight="bold" />
              </span>

              <button
                type="button"
                className="queue-track-main"
                onClick={() => playQueueIndex(index)}
              >
                <CoverImage
                  src={track.cover}
                  alt={track.title}
                  className="queue-thumb"
                />
                <div className="queue-meta">
                  <strong className="truncate-line">
                    {isCurrent && isPlaying ? "▶ " : ""}
                    {track.title}
                  </strong>
                  <span className="truncate-line">
                    {track.artist} · {formatTime(track.duration)}
                  </span>
                </div>
              </button>

              <div className="queue-item-actions">
                <button
                  type="button"
                  aria-label="Move up"
                  disabled={index === 0}
                  onClick={() => reorderQueue(index, index - 1)}
                  title="Move up"
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  disabled={index === queueTracks.length - 1}
                  onClick={() => reorderQueue(index, index + 1)}
                  title="Move down"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  aria-label={`Play ${track.title}`}
                  onClick={() => playQueueIndex(index)}
                  title="Play now"
                >
                  <Play size={14} weight="fill" />
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${track.title} from queue`}
                  onClick={() => removeFromQueue(index)}
                  title="Remove"
                >
                  <Trash size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default QueuePanel;
