import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MagnifyingGlass,
  Bell,
  Play,
  X,
  GearSix,
} from "@phosphor-icons/react";
import CoverImage from "../common/CoverImage";
import { useMusic } from "../../context/MusicContext";
import { searchCatalog, FEATURED_RELEASE } from "../../services/musicService";

function Topbar() {
  const navigate = useNavigate();
  const {
    searchQuery,
    setSearchQuery,
    playTrack,
    setIsSettingsOpen,
    recentlyPlayedIds,
  } = useMusic();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const searchWrapRef = useRef(null);
  const notifWrapRef = useRef(null);

  const results = searchCatalog(searchQuery);
  const hasResults =
    results.songs.length > 0 ||
    results.podcasts.length > 0 ||
    results.artists.length > 0 ||
    results.albums.length > 0;

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setIsSearchOpen(false);
    navigate("/library");
  };

  return (
    <header className="topbar">
      <div className="topbar-row-top">
        <div className="topbar-greeting">
          <h2>
            <span className="greeting-lead">Hello,</span>{" "}
            <span className="greeting-accent">Music Lover!</span>
          </h2>
          <p>What would you like to listen to today?</p>
        </div>

        <div className="topbar-utility-group">
          <div className="topbar-notif-wrap" ref={notifWrapRef}>
            <button
              type="button"
              className="notification-btn"
              onClick={() => setIsNotifOpen((v) => !v)}
              aria-label="Listening Updates"
              aria-expanded={isNotifOpen}
              title="Listening Updates"
            >
              <Bell size={18} weight="fill" />
              <span>Updates</span>
            </button>

            {isNotifOpen && (
              <div className="notif-popover">
                <h4>Listening Updates</h4>
                <button
                  type="button"
                  className="notif-item"
                  onClick={() => {
                    playTrack(FEATURED_RELEASE.trackId);
                    setIsNotifOpen(false);
                  }}
                >
                  <strong>Featured: {FEATURED_RELEASE.title}</strong>
                  <span>{FEATURED_RELEASE.artist} · Ready to play</span>
                </button>
                <button
                  type="button"
                  className="notif-item"
                  onClick={() => {
                    navigate("/explore?tab=Podcast");
                    setIsNotifOpen(false);
                  }}
                >
                  <strong>Podcast Episodes</strong>
                  <span>4 local episodes available in Explore</span>
                </button>
                <div className="notif-item static">
                  <strong>Recently Played</strong>
                  <span>
                    {recentlyPlayedIds.length} items saved in local history
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="topbar-icon-btn"
            onClick={() => setIsSettingsOpen(true)}
            title="Settings & Preferences (?)"
            aria-label="Settings and Preferences"
          >
            <GearSix size={19} />
          </button>

          <div
            className="profile-avatar"
            title="SoundWave Listener"
            aria-hidden="true"
          >
            H
          </div>
        </div>
      </div>

      <div className="topbar-search-wrap" ref={searchWrapRef}>
        <form onSubmit={handleSearchSubmit} className="topbar-search-form">
          <MagnifyingGlass size={16} className="topbar-search-icon" />
          <input
            type="text"
            placeholder="Search songs, podcasts, artists..."
            className="topbar-search"
            value={searchQuery}
            onFocus={() => setIsSearchOpen(true)}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setIsSearchOpen(true);
            }}
            aria-label="Search catalog"
          />
          {searchQuery && (
            <button
              type="button"
              className="topbar-search-clear"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </form>

        {isSearchOpen && searchQuery.trim() && (
          <div className="topbar-search-dropdown">
            {!hasResults ? (
              <div className="search-dropdown-empty">
                No matches found for &ldquo;{searchQuery}&rdquo;
              </div>
            ) : (
              <>
                {results.songs.slice(0, 4).map((song) => (
                  <button
                    key={song.id}
                    type="button"
                    className="search-dropdown-row"
                    onClick={() => {
                      playTrack(song);
                      setIsSearchOpen(false);
                    }}
                  >
                    <CoverImage src={song.cover} alt={song.title} />
                    <div>
                      <strong>{song.title}</strong>
                      <span>Song · {song.artist}</span>
                    </div>
                    <Play size={14} weight="fill" />
                  </button>
                ))}

                {results.podcasts.slice(0, 2).map((ep) => (
                  <button
                    key={ep.id}
                    type="button"
                    className="search-dropdown-row"
                    onClick={() => {
                      playTrack(ep);
                      setIsSearchOpen(false);
                    }}
                  >
                    <CoverImage src={ep.cover} alt={ep.title} />
                    <div>
                      <strong>{ep.title}</strong>
                      <span>Podcast · {ep.album}</span>
                    </div>
                    <Play size={14} weight="fill" />
                  </button>
                ))}

                {results.artists.slice(0, 2).map((artist) => (
                  <button
                    key={artist.id}
                    type="button"
                    className="search-dropdown-row"
                    onClick={() => {
                      navigate(`/artist/${artist.id}`);
                      setIsSearchOpen(false);
                    }}
                  >
                    <CoverImage
                      src={artist.image}
                      alt={artist.name}
                      className="round"
                      rounded
                    />
                    <div>
                      <strong>{artist.name}</strong>
                      <span>Artist · {artist.genre}</span>
                    </div>
                  </button>
                ))}

                {results.albums.slice(0, 2).map((album) => (
                  <button
                    key={album.id}
                    type="button"
                    className="search-dropdown-row"
                    onClick={() => {
                      navigate(`/album/${album.id}`);
                      setIsSearchOpen(false);
                    }}
                  >
                    <CoverImage src={album.cover} alt={album.title} />
                    <div>
                      <strong>{album.title}</strong>
                      <span>Collection · {album.artist}</span>
                    </div>
                  </button>
                ))}

                <button
                  type="button"
                  className="search-dropdown-footer"
                  onClick={() => {
                    setIsSearchOpen(false);
                    navigate("/library");
                  }}
                >
                  Open full results in Library
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default Topbar;