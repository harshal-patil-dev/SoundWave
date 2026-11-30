import {
  Play,
  Pause,
  Heart,
  DotsThreeVertical,
  Trash,
} from "@phosphor-icons/react";
import CoverImage from "../../components/common/CoverImage";
import { useMusic } from "../../context/MusicContext";
import { formatTime } from "../../utils/formatTime";

function SongCard({ song, queueIds = null, onRemoveFromPlaylist = null }) {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    likedIds,
    toggleLike,
    openContextMenu,
  } = useMusic();

  const isCurrent = currentTrack?.id === song.id;
  const isActivePlaying = isCurrent && isPlaying;
  const isLiked = likedIds.includes(song.id);

  const handleDragStart = (e) => {
    e.dataTransfer.setData("application/x-soundwave-track", song.id);
    e.dataTransfer.setData("text/plain", song.id);
    e.dataTransfer.effectAllowed = "copyMove";
  };

  return (
    <div
      className={`song-card ${isCurrent ? "active-track" : ""}`}
      draggable
      onDragStart={handleDragStart}
      onContextMenu={(e) => openContextMenu(e, song)}
    >
      <button
        type="button"
        className="song-cover"
        onClick={() => playTrack(song, queueIds)}
        aria-label={
          isActivePlaying ? `Pause ${song.title}` : `Play ${song.title}`
        }
      >
        <CoverImage src={song.cover} alt={song.title} />
        <span className="song-cover-overlay">
          {isActivePlaying ? (
            <Pause size={18} weight="fill" />
          ) : (
            <Play size={18} weight="fill" />
          )}
        </span>
      </button>

      <div
        className="song-info"
        onClick={() => playTrack(song, queueIds)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            playTrack(song, queueIds);
          }
        }}
      >
        <h3 className="truncate-line">{song.title}</h3>
        <p className="truncate-line">
          {song.artist} · {song.type === "podcast" ? "Podcast" : song.genre}
          {song.assetId ? ` · ${song.assetId}` : ""}
        </p>
      </div>

      <span className="song-duration tabular-nums">
        {formatTime(song.duration)}
      </span>

      <div className="song-card-actions">
        <button
          type="button"
          className={`song-action-btn ${isLiked ? "liked" : ""}`}
          onClick={() => toggleLike(song.id)}
          aria-label={isLiked ? `Unlike ${song.title}` : `Like ${song.title}`}
          title="Favorite"
        >
          <Heart size={17} weight={isLiked ? "fill" : "regular"} />
        </button>

        {onRemoveFromPlaylist && (
          <button
            type="button"
            className="song-action-btn"
            onClick={() => onRemoveFromPlaylist(song.id)}
            aria-label={`Remove ${song.title} from playlist`}
            title="Remove from playlist"
          >
            <Trash size={17} />
          </button>
        )}

        <button
          type="button"
          className="song-action-btn"
          onClick={(e) => openContextMenu(e, song)}
          aria-label={`More options for ${song.title}`}
          title="Add to playlist / queue"
        >
          <DotsThreeVertical size={18} weight="bold" />
        </button>
      </div>
    </div>
  );
}

export default SongCard;