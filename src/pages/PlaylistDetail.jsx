import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import {
  Play,
  Shuffle,
  ArrowLeft,
  PencilSimple,
  Trash,
  Plus,
  X,
  MusicNotes,
} from "@phosphor-icons/react";
import LibraryGrid from "../features/library/LibraryGrid";
import SectionHeader from "../components/common/SectionHeader";
import CoverImage from "../components/common/CoverImage";
import { useMusic } from "../context/MusicContext";
import { useDialogAccessibility } from "../hooks/useDialogAccessibility";
import {
  TRACKS,
  getTrackById,
  getPlaylistCover,
} from "../services/musicService";
import { formatTime } from "../utils/formatTime";

function PlaylistDetail() {
  const { id } = useParams();
  return <PlaylistDetailContent key={id} id={id} />;
}

function PlaylistDetailContent({ id }) {
  const navigate = useNavigate();
  const {
    playlists,
    playTrack,
    renamePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
  } = useMusic();

  const playlist = playlists.find((p) => p.id === id);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [nameInput, setNameInput] = useState(playlist?.name || "");
  const [descInput, setDescInput] = useState(playlist?.description || "");
  const deleteModalRef = useRef(null);

  useDialogAccessibility({
    isOpen: isDeleteConfirmOpen && Boolean(playlist),
    containerRef: deleteModalRef,
    onClose: () => setIsDeleteConfirmOpen(false),
    lockScroll: true,
  });

  if (!playlist) {
    return (
      <div className="empty-library">
        <h3>Playlist not found</h3>
        <p>This playlist may have been deleted.</p>
        <button
          type="button"
          className="primary-pill-btn"
          onClick={() => navigate("/playlists")}
        >
          Back to Playlists
        </button>
      </div>
    );
  }

  const tracks = playlist.songIds.map(getTrackById).filter(Boolean);
  const cover = getPlaylistCover(playlist);
  const totalSeconds = tracks.reduce((sum, t) => sum + (t.duration || 0), 0);
  const suggested = TRACKS.filter(
    (t) => !playlist.songIds.includes(t.id)
  ).slice(0, 6);

  const handleSaveRename = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    renamePlaylist(playlist.id, nameInput, descInput);
    setIsEditing(false);
  };

  const handleShufflePlay = () => {
    if (tracks.length === 0) return;
    const shuffled = [...playlist.songIds].sort(() => Math.random() - 0.5);
    const first = getTrackById(shuffled[0]);
    if (first) playTrack(first, shuffled);
  };

  return (
    <div className="page-stack">
      <button
        type="button"
        className="back-link-btn"
        onClick={() => navigate("/playlists")}
      >
        <ArrowLeft size={17} />
        <span>All Playlists</span>
      </button>

      <div className="detail-hero-card">
        <div className="detail-cover-box">
          {cover ? (
            <CoverImage src={cover} alt={playlist.name} loading="eager" />
          ) : (
            <MusicNotes size={52} weight="duotone" aria-hidden="true" />
          )}
        </div>

        <div className="detail-hero-meta">
          <span className="meta-kicker">Playlist</span>
          {isEditing ? (
            <form onSubmit={handleSaveRename} className="inline-edit-form">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                autoFocus
                required
              />
              <input
                type="text"
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                placeholder="Description"
              />
              <div className="form-row-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-pill-btn">
                  Save
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1>{playlist.name}</h1>
              <p>{playlist.description}</p>
              <div className="detail-stats tabular-nums">
                {tracks.length} {tracks.length === 1 ? "track" : "tracks"} ·{" "}
                {formatTime(totalSeconds)} total
              </div>
            </>
          )}

          <div className="detail-actions">
            {tracks.length > 0 && (
              <>
                <button
                  type="button"
                  className="primary-pill-btn"
                  onClick={() => playTrack(tracks[0], playlist.songIds)}
                >
                  <Play size={16} weight="fill" />
                  <span>Play All</span>
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={handleShufflePlay}
                >
                  <Shuffle size={16} />
                  <span>Shuffle</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setNameInput(playlist.name);
                setDescInput(playlist.description || "");
                setIsEditing((v) => !v);
              }}
            >
              <PencilSimple size={16} />
              <span>Rename</span>
            </button>

            <button
              type="button"
              className="secondary-btn danger-outline"
              onClick={() => setIsDeleteConfirmOpen(true)}
            >
              <Trash size={16} />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>

      <section className="home-section">
        <SectionHeader title="Tracks in this Playlist" />
        <LibraryGrid
          songs={tracks}
          queueIds={playlist.songIds}
          emptyTitle="This playlist is empty"
          emptySubtitle="Add tracks from the suggestions below or via right-click anywhere in SoundWave."
          onRemoveFromPlaylist={(trackId) =>
            removeTrackFromPlaylist(playlist.id, trackId)
          }
        />
      </section>

      {suggested.length > 0 && (
        <section className="home-section">
          <SectionHeader
            title="Add More Tracks"
            subtitle="Click + to add directly to this playlist"
          />
          <div className="suggested-add-list">
            {suggested.map((track) => (
              <div key={track.id} className="suggested-add-row">
                <div className="suggested-add-thumb">
                  <CoverImage src={track.cover} alt={track.title} />
                </div>
                <div className="suggested-add-meta">
                  <strong>{track.title}</strong>
                  <span>
                    {track.artist} · {formatTime(track.duration)}
                  </span>
                </div>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => addTrackToPlaylist(playlist.id, track.id)}
                >
                  <Plus size={15} weight="bold" />
                  <span>Add</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {isDeleteConfirmOpen &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => setIsDeleteConfirmOpen(false)}
            role="presentation"
          >
            <div
              ref={deleteModalRef}
              className="settings-modal small"
              onClick={(e) => e.stopPropagation()}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-playlist-detail-title"
              tabIndex={-1}
            >
              <div className="modal-header">
                <h3 id="delete-playlist-detail-title">Delete Playlist?</h3>
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="confirm-text">
                Are you sure you want to delete &ldquo;{playlist.name}&rdquo;?
                Tracks inside remain in your library.
              </p>
              <div className="form-row-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setIsDeleteConfirmOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="danger-btn"
                  onClick={() => {
                    deletePlaylist(playlist.id);
                    setIsDeleteConfirmOpen(false);
                    navigate("/playlists");
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default PlaylistDetail;
