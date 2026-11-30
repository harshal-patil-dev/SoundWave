import SongCard from "../music/SongCard";

function LibraryGrid({
  songs = [],
  queueIds = null,
  emptyTitle = "No matching tracks",
  emptySubtitle = "Try clearing your search or switching filter tabs.",
  onRemoveFromPlaylist = null,
}) {
  if (songs.length === 0) {
    return (
      <div className="empty-library">
        <h3>{emptyTitle}</h3>
        <p>{emptySubtitle}</p>
      </div>
    );
  }

  const resolvedQueueIds = queueIds || songs.map((s) => s.id);

  return (
    <div className="library-grid">
      {songs.map((song) => (
        <SongCard
          key={song.id}
          song={song}
          queueIds={resolvedQueueIds}
          onRemoveFromPlaylist={onRemoveFromPlaylist}
        />
      ))}
    </div>
  );
}

export default LibraryGrid;