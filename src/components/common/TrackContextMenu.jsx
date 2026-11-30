import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Play,
  Queue,
  ListPlus,
  Heart,
  User,
  Disc,
  Plus,
  X,
} from "@phosphor-icons/react";
import { useMusic } from "../../context/MusicContext";
import { useDialogAccessibility } from "../../hooks/useDialogAccessibility";

function TrackContextMenu() {
  const navigate = useNavigate();
  const {
    contextMenu,
    closeContextMenu,
    playTrack,
    playNextInQueue,
    addToQueue,
    playlists,
    addTrackToPlaylist,
    createPlaylist,
    likedIds,
    toggleLike,
    setIsExpandedPlayerOpen,
  } = useMusic();

  const [newPlName, setNewPlName] = useState("");
  const [showNewInput, setShowNewInput] = useState(false);
  const menuRef = useRef(null);
  const isOpen = Boolean(contextMenu && contextMenu.track);

  useDialogAccessibility({
    isOpen,
    containerRef: menuRef,
    onClose: () => {
      setShowNewInput(false);
      setNewPlName("");
      closeContextMenu();
    },
    lockScroll: false,
    isMenu: true,
  });

  if (!isOpen) return null;

  const { track, x, y } = contextMenu;
  const isLiked = likedIds.includes(track.id);

  const handleCreateAndAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!newPlName.trim()) return;
    createPlaylist(newPlName, "", [track.id]);
    setNewPlName("");
    setShowNewInput(false);
    closeContextMenu();
  };

  return createPortal(
    <div
      className="context-menu-backdrop"
      onClick={closeContextMenu}
      role="presentation"
    >
      <div
        ref={menuRef}
        className="track-context-menu"
        style={{ top: y, left: x }}
        onClick={(e) => e.stopPropagation()}
        role="menu"
        aria-label={`Options for ${track.title}`}
        tabIndex={-1}
      >
        <div className="context-menu-header">
          <div className="context-menu-title-wrap">
            <strong>{track.title}</strong>
            <span>{track.artist}</span>
          </div>
          <button
            type="button"
            className="context-menu-close-btn"
            onClick={closeContextMenu}
            aria-label="Close track options"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

      <button
        type="button"
        className="context-menu-item"
        role="menuitem"
        onClick={() => {
          playTrack(track);
          closeContextMenu();
        }}
      >
        <Play size={16} weight="fill" />
        <span>Play Now</span>
      </button>

      <button
        type="button"
        className="context-menu-item"
        role="menuitem"
        onClick={() => {
          playNextInQueue(track);
          closeContextMenu();
        }}
      >
        <Queue size={16} />
        <span>Play Next</span>
      </button>

      <button
        type="button"
        className="context-menu-item"
        role="menuitem"
        onClick={() => {
          addToQueue(track);
          closeContextMenu();
        }}
      >
        <ListPlus size={16} />
        <span>Add to Queue</span>
      </button>

      <button
        type="button"
        className="context-menu-item"
        role="menuitem"
        onClick={() => {
          toggleLike(track.id);
          closeContextMenu();
        }}
      >
        <Heart size={16} weight={isLiked ? "fill" : "regular"} />
        <span>{isLiked ? "Remove from Liked" : "Save to Liked"}</span>
      </button>

      <div className="context-menu-divider" />

      <div className="context-menu-section-label">Add to Playlist</div>
      <div className="context-playlist-list">
        {playlists.map((pl) => (
          <button
            key={pl.id}
            type="button"
            className="context-menu-item"
        role="menuitem"
            onClick={() => {
              addTrackToPlaylist(pl.id, track.id);
              closeContextMenu();
            }}
          >
            <Plus size={14} />
            <span className="truncate-line">{pl.name}</span>
          </button>
        ))}

        {showNewInput ? (
          <form onSubmit={handleCreateAndAdd} className="context-new-pl-form">
            <input
              type="text"
              placeholder="Playlist name..."
              value={newPlName}
              onChange={(e) => setNewPlName(e.target.value)}
              autoFocus
            />
            <button type="submit">Add</button>
          </form>
        ) : (
          <button
            type="button"
            className="context-menu-item accent"
            onClick={(e) => {
              e.stopPropagation();
              setShowNewInput(true);
            }}
          >
            <Plus size={15} weight="bold" />
            <span>New Playlist</span>
          </button>
        )}
      </div>

      <div className="context-menu-divider" />

      {track.artistId && (
        <button
          type="button"
          className="context-menu-item"
        role="menuitem"
          onClick={() => {
            setIsExpandedPlayerOpen(false);
            navigate(`/artist/${track.artistId}`);
            closeContextMenu();
          }}
        >
          <User size={16} />
          <span>Go to Artist</span>
        </button>
      )}

      {track.type === "podcast" && track.showId ? (
        <button
          type="button"
          className="context-menu-item"
        role="menuitem"
          onClick={() => {
            setIsExpandedPlayerOpen(false);
            navigate(`/podcast/${track.showId}`);
            closeContextMenu();
          }}
        >
          <Disc size={16} />
          <span>Go to Podcast Show</span>
        </button>
      ) : (
        track.albumId && (
          <button
            type="button"
            className="context-menu-item"
        role="menuitem"
            onClick={() => {
              setIsExpandedPlayerOpen(false);
              navigate(`/album/${track.albumId}`);
              closeContextMenu();
            }}
          >
            <Disc size={16} />
            <span>Go to Album</span>
          </button>
        )
      )}
      </div>
    </div>,
    document.body
  );
}

export default TrackContextMenu;
