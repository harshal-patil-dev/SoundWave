import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Play } from "@phosphor-icons/react";
import SearchBar from "../features/search/SearchBar";
import LibraryGrid from "../features/library/LibraryGrid";
import ArtistCard from "../features/music/ArtistCard";
import AlbumCard from "../features/music/AlbumCard";
import { useMusic } from "../context/MusicContext";
import {
  TRACKS,
  ALBUMS,
  ARTISTS,
  getTrackById,
} from "../services/musicService";

const TABS = [
  { id: "all", label: "All Audio" },
  { id: "songs", label: "Songs" },
  { id: "podcasts", label: "Podcasts" },
  { id: "liked", label: "Liked" },
  { id: "recent", label: "Recent" },
  { id: "albums", label: "Collections" },
  { id: "artists", label: "Artists" },
];

function Library() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    searchQuery,
    setSearchQuery,
    likedIds,
    recentlyPlayedIds,
    playTrack,
  } = useMusic();

  const paramTab = searchParams.get("tab");
  const activeTab = TABS.some((t) => t.id === paramTab) ? paramTab : "all";
  const [genreFilter, setGenreFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const handleTabChange = (tabId) => {
    if (tabId === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ tab: tabId });
    }
  };

  const genres = useMemo(
    () => ["All", ...new Set(TRACKS.map((t) => t.genre))],
    []
  );

  const q = searchQuery.trim().toLowerCase();

  const filteredTracks = useMemo(() => {
    let list = TRACKS;
    if (activeTab === "songs") list = list.filter((t) => t.type === "song");
    if (activeTab === "podcasts")
      list = list.filter((t) => t.type === "podcast");
    if (activeTab === "liked")
      list = list.filter((t) => likedIds.includes(t.id));
    if (activeTab === "recent")
      list = recentlyPlayedIds.map(getTrackById).filter(Boolean);

    if (genreFilter !== "All") {
      list = list.filter((t) => t.genre === genreFilter);
    }

    if (q) {
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q) ||
          t.genre.toLowerCase().includes(q) ||
          (t.assetId && t.assetId.toLowerCase().includes(q)) ||
          (t.audioUrl && t.audioUrl.toLowerCase().includes(q))
      );
    }

    if (sortBy === "title") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "artist") {
      list = [...list].sort((a, b) => a.artist.localeCompare(b.artist));
    } else if (sortBy === "duration") {
      list = [...list].sort((a, b) => a.duration - b.duration);
    }
    return list;
  }, [activeTab, genreFilter, q, sortBy, likedIds, recentlyPlayedIds]);

  const filteredAlbums = useMemo(() => {
    return ALBUMS.filter(
      (a) =>
        (!q ||
          a.title.toLowerCase().includes(q) ||
          a.artist.toLowerCase().includes(q) ||
          a.genre.toLowerCase().includes(q)) &&
        (genreFilter === "All" || a.genre === genreFilter)
    );
  }, [q, genreFilter]);

  const filteredArtists = useMemo(() => {
    return ARTISTS.filter(
      (a) =>
        (!q ||
          a.name.toLowerCase().includes(q) ||
          a.genre.toLowerCase().includes(q)) &&
        (genreFilter === "All" || a.genre === genreFilter)
    );
  }, [q, genreFilter]);

  return (
    <div className="page-stack">
      <div className="page-hero-strip">
        <div>
          <h1>Your Library</h1>
          <p>
            Search across songs, podcasts, liked audio, collections, and
            creators.
          </p>
        </div>

        {activeTab !== "albums" &&
          activeTab !== "artists" &&
          filteredTracks.length > 0 && (
            <button
              type="button"
              className="primary-pill-btn"
              onClick={() =>
                playTrack(
                  filteredTracks[0],
                  filteredTracks.map((t) => t.id)
                )
              }
            >
              <Play size={16} weight="fill" />
              <span>Play Results ({filteredTracks.length})</span>
            </button>
          )}
      </div>

      <div className="library-controls-bar">
        <SearchBar
          value={searchQuery}
          onSearch={setSearchQuery}
          placeholder="Search by title, artist, collection, or genre..."
        />

        <div className="library-selects">
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            aria-label="Filter by genre"
          >
            {genres.map((g) => (
              <option key={g} value={g}>
                {g === "All" ? "All Genres" : g}
              </option>
            ))}
          </select>

          {activeTab !== "albums" && activeTab !== "artists" && (
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort tracks"
            >
              <option value="default">Sort: Featured</option>
              <option value="title">Sort: Title A–Z</option>
              <option value="artist">Sort: Artist</option>
              <option value="duration">Sort: Duration</option>
            </select>
          )}
        </div>
      </div>

      <div className="filter-pills-row" role="tablist" aria-label="Library sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`filter-tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => handleTabChange(tab.id)}
          >
            {tab.label}
            {tab.id === "liked" ? ` (${likedIds.length})` : ""}
            {tab.id === "recent" ? ` (${recentlyPlayedIds.length})` : ""}
          </button>
        ))}
      </div>

      {activeTab === "albums" ? (
        filteredAlbums.length === 0 ? (
          <div className="empty-library">
            <h3>No collections match your filter</h3>
            <p>Try clearing the search query or selecting All Genres.</p>
          </div>
        ) : (
          <div className="albums-grid">
            {filteredAlbums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        )
      ) : activeTab === "artists" ? (
        filteredArtists.length === 0 ? (
          <div className="empty-library">
            <h3>No artists match your filter</h3>
            <p>Try clearing the search query or selecting All Genres.</p>
          </div>
        ) : (
          <div className="artists-directory-grid">
            {filteredArtists.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        )
      ) : (
        <LibraryGrid
          songs={filteredTracks}
          queueIds={filteredTracks.map((t) => t.id)}
          emptyTitle={
            activeTab === "liked"
              ? "No liked tracks yet"
              : activeTab === "recent"
                ? "No recently played tracks yet"
                : "No matching tracks found"
          }
          emptySubtitle={
            activeTab === "liked"
              ? "Click the heart icon on any track or podcast to save it here."
              : activeTab === "recent"
                ? "Play any track or podcast episode to start building your listening history."
                : "Try another search term or genre filter."
          }
        />
      )}
    </div>
  );
}

export default Library;
