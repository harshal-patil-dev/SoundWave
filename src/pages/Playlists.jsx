import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Plus, X } from "@phosphor-icons/react";
import PlaylistCard from "../features/playlist/PlaylistCard";
import LibraryGrid from "../features/library/LibraryGrid";
import SectionHeader from "../components/common/SectionHeader";
import { useMusic } from "../context/MusicContext";
import { useDialogAccessibility } from "../hooks/useDialogAccessibility";
import { TRACKS } from "../services/musicService";

function Playlists() {
  const {
    playlists,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
  } = useMusic();

  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const [editingPlaylist, setEditingPlaylist] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const [deletingPlaylist, setDeletingPlaylist] = useState(null);
  const renameModalRef = useRef(null);
  const deleteModalRef = useRef(null);

  useDialogAccessibility({
    isOpen: Boolean(editingPlaylist),
    containerRef: renameModalRef,
    onClose: () => setEditingPlaylist(null),
    lockScroll: true,
  });

  useDialogAccessibility({
    isOpen: Boolean(deletingPlaylist),
    containerRef: deleteModalRef,
    onClose: () => setDeletingPlaylist(null),
    lockScroll: true,
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createPlaylist(newName, newDesc);
    setNewName("");
    setNewDesc("");
    setIsCreating(false);
  };

  const openRename = (playlist) => {
    setEditingPlaylist(playlist);
    setEditName(playlist.name);
    setEditDesc(playlist.description || "");
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    if (!editingPlaylist || !editName.trim()) return;
    renamePlaylist(editingPlaylist.id, editName, editDesc);
    setEditingPlaylist(null);
  };

  return (
    <div className="page-stack">
      <div className="page-hero-strip">
        <div>
          <h1>Your Playlists</h1>
          <p>
            Create, rename, and organize collections. Drag any track below onto
            a playlist card or use the menu button.
          </p>
        </div>

        <button
          type="button"
          className="primary-pill-btn"
          onClick={() => setIsCreating((v) => !v)}
        >
          <Plus size={16} weight="bold" />
          <span>New Playlist</span>
        </button>
      </div>

      {isCreating && (
        <form className="playlist-form-card" onSubmit={handleCreate}>
          <div className="form-row-inputs">
            <input
              type="text"
              placeholder="Playlist name (e.g. Late Night Synth)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
              required
            />
            <input
              type="text"
              placeholder="Short description (optional)"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
          </div>
          <div className="form-row-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setIsCreating(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-pill-btn">
              Create Playlist
            </button>
          </div>
        </form>
      )}

      {playlists.length === 0 ? (
        <div className="empty-library">
          <h3>No playlists yet</h3>
          <p>Create your first playlist to start organizing tracks.</p>
          <button
            type="button"
            className="primary-pill-btn"
            onClick={() => setIsCreating(true)}
          >
            <Plus size={16} weight="bold" />
            <span>Create Playlist</span>
          </button>
        </div>
      ) : (
        <div className="playlists-grid">
          {playlists.map((pl) => (
            <PlaylistCard
              key={pl.id}
              playlist={pl}
              onRename={openRename}
              onDelete={(p) => setDeletingPlaylist(p)}
            />
          ))}
        </div>
      )}

      <section className="home-section">
        <SectionHeader
          title="Quick Drag & Add"
          subtitle="Drag any song or podcast episode onto a playlist card above, or click ··· to add"
        />
        <LibraryGrid songs={TRACKS.slice(0, 6)} />
      </section>

      {editingPlaylist &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => setEditingPlaylist(null)}
            role="presentation"
          >
            <form
              ref={renameModalRef}
              className="settings-modal small"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleRenameSubmit}
              role="dialog"
              aria-modal="true"
              aria-labelledby="rename-playlist-modal-title"
              tabIndex={-1}
            >
              <div className="modal-header">
                <h3 id="rename-playlist-modal-title">Rename Playlist</h3>
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={() => setEditingPlaylist(null)}
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="modal-form-fields">
                <label>
                  <span>Name</span>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                    required
                  />
                </label>
                <label>
                  <span>Description</span>
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                  />
                </label>
              </div>
              <div className="form-row-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setEditingPlaylist(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-pill-btn">
                  Save Changes
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {deletingPlaylist &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => setDeletingPlaylist(null)}
            role="presentation"
          >
            <div
              ref={deleteModalRef}
              className="settings-modal small"
              onClick={(e) => e.stopPropagation()}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-playlist-modal-title"
              tabIndex={-1}
            >
              <div className="modal-header">
                <h3 id="delete-playlist-modal-title">Delete Playlist?</h3>
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={() => setDeletingPlaylist(null)}
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="confirm-text">
                Are you sure you want to delete &ldquo;{deletingPlaylist.name}
                &rdquo;? Tracks inside remain in your library.
              </p>
              <div className="form-row-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setDeletingPlaylist(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="danger-btn"
                  onClick={() => {
                    deletePlaylist(deletingPlaylist.id);
                    setDeletingPlaylist(null);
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

export default Playlists;
