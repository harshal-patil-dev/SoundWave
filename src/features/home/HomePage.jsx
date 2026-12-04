import { useNavigate } from "react-router-dom";
import {
  Play,
  Pause,
  ArrowRight,
  ClockCounterClockwise,
} from "@phosphor-icons/react";
import SectionHeader from "../../components/common/SectionHeader";
import CoverImage from "../../components/common/CoverImage";
import ArtistCard from "../music/ArtistCard";
import AlbumCard from "../music/AlbumCard";
import SongCard from "../music/SongCard";
import { useMusic } from "../../context/MusicContext";
import { formatTime } from "../../utils/formatTime";
import {
  ARTISTS,
  ALBUMS,
  FEATURED_RELEASE,
  getTrackById,
} from "../../services/musicService";

function HomePage() {
  const navigate = useNavigate();
  const { currentTrack, isPlaying, playTrack, recentlyPlayedIds } = useMusic();

  const featuredTrack = getTrackById(FEATURED_RELEASE.trackId);
  const isFeaturedPlaying =
    currentTrack?.id === featuredTrack?.id && isPlaying;

  const topArtists = ARTISTS.slice(0, 6);
  const homeAlbums = ALBUMS.slice(0, 4);
  const recentTracks = recentlyPlayedIds.map(getTrackById).filter(Boolean);
  const recentQueueIds = recentTracks.map((t) => t.id);
  const displayedRecent = recentTracks.slice(0, 6);

  return (
    <div className="home-page">
      <div className="home-top-layout">
        <section className="featured-section" aria-label="Featured release">
          <div className="featured-artwork">
            <CoverImage
              src={FEATURED_RELEASE.image}
              alt={FEATURED_RELEASE.title}
              loading="eager"
              skeletonTheme="dark"
            />
          </div>

          <div className="featured-content">
            <span className="featured-kicker">
              {FEATURED_RELEASE.badge} · {FEATURED_RELEASE.artist}
            </span>
            <h1>{FEATURED_RELEASE.title}</h1>
            <p>{FEATURED_RELEASE.subtitle}</p>
            <div className="featured-cta-row">
              <button
                type="button"
                className="featured-play-btn"
                onClick={() => featuredTrack && playTrack(featuredTrack)}
              >
                {isFeaturedPlaying ? (
                  <>
                    <Pause size={16} weight="fill" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play size={16} weight="fill" />
                    <span>Play Now</span>
                  </>
                )}
              </button>

              {featuredTrack && (
                <button
                  type="button"
                  className="featured-secondary-btn"
                  onClick={() => navigate(`/album/${featuredTrack.albumId}`)}
                >
                  <span>View Collection</span>
                  <span className="featured-duration-chip tabular-nums">
                    {formatTime(featuredTrack.duration)}
                  </span>
                  <ArrowRight size={14} weight="bold" />
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="top-artists-section" aria-label="Top creators">
          <SectionHeader
            title="Your Top Artists"
            subtitle="Creators in your local catalog"
            action="See All"
            onAction={() => navigate("/library?tab=artists")}
          />

          <div className="artists-grid">
            {topArtists.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        </section>
      </div>

      <section className="home-section" aria-label="Recently Played">
        <SectionHeader
          title="Recently Played"
          subtitle={
            recentTracks.length > 0
              ? "Most recent listening activity, newest first"
              : "Tracks and episodes you play will appear here"
          }
          action={recentTracks.length > 0 ? "See All" : undefined}
          onAction={
            recentTracks.length > 0
              ? () => navigate("/library?tab=recent")
              : undefined
          }
        />

        {displayedRecent.length > 0 ? (
          <div className="recent-tracks-grid">
            {displayedRecent.map((track) => (
              <SongCard
                key={track.id}
                song={track}
                queueIds={recentQueueIds}
              />
            ))}
          </div>
        ) : (
          <div className="recent-empty-state">
            <span className="recent-empty-icon" aria-hidden="true">
              <ClockCounterClockwise size={22} weight="duotone" />
            </span>
            <div className="recent-empty-copy">
              <h3>No listening history yet</h3>
              <p>
                Play any track or podcast episode to start building your
                personal listening history.
              </p>
            </div>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => navigate("/library")}
            >
              Browse Library
            </button>
          </div>
        )}
      </section>

      <section className="home-section">
        <SectionHeader
          title="Listening Highlights"
          subtitle="Curated local collections ready to stream"
          action="See More"
          onAction={() => navigate("/library?tab=albums")}
        />

        <div className="albums-grid">
          {homeAlbums.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
