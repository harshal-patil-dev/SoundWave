import { useNavigate, useSearchParams } from "react-router-dom";
import { Play } from "@phosphor-icons/react";
import SectionHeader from "../components/common/SectionHeader";
import CoverImage from "../components/common/CoverImage";
import LibraryGrid from "../features/library/LibraryGrid";
import AlbumCard from "../features/music/AlbumCard";
import { useMusic } from "../context/MusicContext";
import {
  TRACKS,
  ALBUMS,
  PODCASTS,
  formatDurationSummary,
  getEpisodesByPodcast,
  getMadeForYouMixes,
  getTrackById,
} from "../services/musicService";

const CATEGORIES = ["All", "Royalty-Free", "Synthetic", "Podcast"];

function Explore() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get("tab");
  const selectedGenre = CATEGORIES.includes(paramTab) ? paramTab : "All";

  const { playTrack, likedIds, recentlyPlayedIds } = useMusic();

  const handleSelectGenre = (genre) => {
    if (genre === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ tab: genre });
    }
  };

  const filteredTracks =
    selectedGenre === "All"
      ? TRACKS
      : TRACKS.filter((t) => t.genre === selectedGenre);

  const madeForYou = getMadeForYouMixes(likedIds, recentlyPlayedIds);

  const getCountForCategory = (cat) =>
    cat === "All"
      ? TRACKS.length
      : TRACKS.filter((t) => t.genre === cat).length;

  return (
    <div className="page-stack">
      <div className="page-hero-strip">
        <div>
          <h1>Explore Sounds &amp; Podcasts</h1>
          <p>
            Browse royalty-free MP3 tracks, synthetic audio demos, and uploaded
            podcast episodes.
          </p>
        </div>
        <button
          type="button"
          className="primary-pill-btn"
          onClick={() => {
            if (filteredTracks[0]) {
              playTrack(
                filteredTracks[0],
                filteredTracks.map((t) => t.id)
              );
            }
          }}
        >
          <Play size={16} weight="fill" />
          <span>Play {selectedGenre === "All" ? "All" : selectedGenre}</span>
        </button>
      </div>

      <div className="filter-pills-row" role="tablist" aria-label="Filter by genre">
        {CATEGORIES.map((genre) => (
          <button
            key={genre}
            type="button"
            role="tab"
            aria-selected={selectedGenre === genre}
            className={`filter-tab-btn ${
              selectedGenre === genre ? "active" : ""
            }`}
            onClick={() => handleSelectGenre(genre)}
          >
            <span>{genre}</span>
            <span className="filter-tab-count tabular-nums">
              {getCountForCategory(genre)}
            </span>
          </button>
        ))}
      </div>

      {(selectedGenre === "All" || selectedGenre === "Podcast") && (
        <section className="home-section">
          <SectionHeader
            title="Podcast Shows"
            subtitle="Spoken-word feeds with playback speed controls"
          />
          <div className="podcasts-grid">
            {PODCASTS.map((show) => {
              const eps = getEpisodesByPodcast(show.id);
              const totalSeconds = eps.reduce(
                (acc, ep) => acc + (ep.duration || 0),
                0
              );
              return (
                <div
                  key={show.id}
                  className="podcast-feature-card"
                  onClick={() => navigate(`/podcast/${show.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(`/podcast/${show.id}`);
                    }
                  }}
                >
                  <div className="podcast-feature-art">
                    <CoverImage src={show.cover} alt={show.title} />
                  </div>
                  <div className="podcast-feature-body">
                    <div className="podcast-feature-copy">
                      <span className="podcast-badge">{show.category}</span>
                      <h3>{show.title}</h3>
                      <p>{show.description}</p>
                    </div>
                    <div className="podcast-feature-footer">
                      <span className="podcast-stats tabular-nums">
                        {eps.length} {eps.length === 1 ? "Episode" : "Episodes"} ·{" "}
                        {formatDurationSummary(totalSeconds)}
                      </span>
                      {eps[0] && (
                        <button
                          type="button"
                          className="mini-play-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            playTrack(
                              eps[0],
                              eps.map((ep) => ep.id)
                            );
                          }}
                        >
                          <Play size={13} weight="fill" />
                          <span>Play Feed</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {selectedGenre === "All" && (
        <section className="home-section">
          <SectionHeader
            title="Made for You"
            subtitle="Personalized mixes built from your listening activity"
          />
          <div className="mixes-grid">
            {madeForYou.map((mix) => (
              <div
                key={mix.id}
                className="mix-card"
                onClick={() => {
                  const first = getTrackById(mix.trackIds[0]);
                  if (first) playTrack(first, mix.trackIds);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    const first = getTrackById(mix.trackIds[0]);
                    if (first) playTrack(first, mix.trackIds);
                  }
                }}
              >
                <div className="mix-card-art">
                  <CoverImage src={mix.cover} alt={mix.title} />
                </div>
                <div className="mix-card-info">
                  <h3 className="truncate-line">{mix.title}</h3>
                  <p>{mix.subtitle}</p>
                  <span className="tabular-nums">{mix.trackIds.length} tracks</span>
                </div>
                <span className="mix-play-badge" aria-hidden="true">
                  <Play size={15} weight="fill" />
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="home-section">
        <SectionHeader
          title={
            selectedGenre === "All"
              ? "Trending Tracks & Episodes"
              : `${selectedGenre} Selection`
          }
          subtitle={`${filteredTracks.length} playable items · Drag onto a playlist or use ··· for options`}
        />

        <LibraryGrid
          songs={filteredTracks}
          queueIds={filteredTracks.map((t) => t.id)}
        />
      </section>

      {selectedGenre !== "Podcast" && (
        <section className="home-section">
          <SectionHeader
            title="Featured Collections"
            subtitle="Grouped releases and creator collections"
          />
          <div className="albums-grid">
            {ALBUMS.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Explore;
