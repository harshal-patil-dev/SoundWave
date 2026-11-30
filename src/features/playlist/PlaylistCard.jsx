import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, PencilSimple, Trash, MusicNotes } from "@phosphor-icons/react";
import CoverImage from "../../components/common/CoverImage";
import { useMusic } from "../../context/MusicContext";
import { getPlaylistCover, getTrackById } from "../../services/musicService";

function PlaylistCard({ playlist, onRename, onDelete }) {
  const navigate = useNavigate();
  const { playTrack, addTrackToPlaylist } = useMusic();
  const [isDragOver, setIsDragOver] = useState(false);

  const cover = getPlaylistCover(playlist);
  const trackCount = playlist.songIds?.length || 0;

  const handlePlayAll = (e) => {
    e.stopPropagation();
    if (!playlist.songIds?.length) return;
    const first = getTrackById(playlist.songIds[0]);
    if (first) {
      playTrack(first, playlist.songIds);
    }
  };

  const handleDragOver = (e) => {
    if (
      e.dataTransfer.types.includes("application/x-soundwave-track") ||
      e.dataTransfer.types.includes("text/plain")
    ) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      if (!isDragOver) setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const trackId =
      e.dataTransfer.getData("application/x-soundwave-track") ||
      e.dataTransfer.getData("text/plain");
    if (trackId) {
      addTrackToPlaylist(playlist.id, trackId);
    }
  };

  return (
    <div
      className={`playlist-card ${isDragOver ? "drag-over" : ""}`}
      onClick={() => navigate(`/playlists/${playlist.id}`)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate(`/playlists/${playlist.id}`);
        }
      }}
    >
      <div className="playlist-cover">
        {cover ? (
          <CoverImage src={cover} alt={playlist.name} />
        ) : (
          <span className="playlist-empty-art" aria-hidden="true">
            <MusicNotes size={38} weight="duotone" />
          </span>
        )}
        {trackCount > 0 && (
          <button
            type="button"
            className="playlist-play-fab"
            onClick={handlePlayAll}
            aria-label={`Play ${playlist.name}`}
          >
            <Play size={17} weight="fill" />
          </button>
        )}
      </div>

      <div className="playlist-info">
        <div className="playlist-title-row">
          <h3 className="truncate-line">{playlist.name}</h3>
          <div
            className="playlist-card-actions"
            onClick={(e) => e.stopPropagation()}
          >
            {onRename && (
              <button
                type="button"
                aria-label={`Rename ${playlist.name}`}
                onClick={() => onRename(playlist)}
                title="Rename playlist"
              >
                <PencilSimple size={15} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                aria-label={`Delete ${playlist.name}`}
                onClick={() => onDelete(playlist)}
                title="Delete playlist"
              >
                <Trash size={15} />
              </button>
            )}
          </div>
        </div>
        <p className="playlist-desc">{playlist.description}</p>
        <span className="playlist-count tabular-nums">
          {trackCount} {trackCount === 1 ? "Track" : "Tracks"}
        </span>
      </div>
    </div>
  );
}

export default PlaylistCard;