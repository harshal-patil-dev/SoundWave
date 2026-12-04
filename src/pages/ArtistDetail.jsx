import { useParams, useNavigate } from "react-router-dom";
import { Play, ArrowLeft } from "@phosphor-icons/react";
import LibraryGrid from "../features/library/LibraryGrid";
import SectionHeader from "../components/common/SectionHeader";
import CoverImage from "../components/common/CoverImage";
import ArtistCard from "../features/music/ArtistCard";
import AlbumCard from "../features/music/AlbumCard";
import { useMusic } from "../context/MusicContext";
import {
  ARTISTS,
  ALBUMS,
  getArtistById,
  getTracksByArtist,
} from "../services/musicService";

function ArtistDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playTrack } = useMusic();

  const artist = getArtistById(id);

  if (!artist) {
    return (
      <div className="empty-library">
        <h3>Artist not found</h3>
        <button
          type="button"
          className="primary-pill-btn"
          onClick={() => navigate("/library?tab=artists")}
        >
          Browse Artists
        </button>
      </div>
    );
  }

  const tracks = getTracksByArtist(artist.id);
  const trackIds = tracks.map((t) => t.id);
  const artistAlbums = ALBUMS.filter((a) => a.artistId === artist.id);
  const relatedArtists = ARTISTS.filter((a) => a.id !== artist.id).slice(0, 4);

  return (
    <div className="page-stack">
      <button
        type="button"
        className="back-link-btn"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={17} />
        <span>Back</span>
      </button>

      <div className="detail-hero-card">
        <div className="detail-cover-box round">
          <CoverImage src={artist.image} alt={artist.name} loading="eager" rounded />
        </div>

        <div className="detail-hero-meta">
          <span className="meta-kicker">
            Creator · {artist.genre} · {artist.category}
          </span>
          <h1>{artist.name}</h1>
          <p>{artist.bio}</p>

          <div className="detail-actions">
            {tracks[0] && (
              <button
                type="button"
                className="primary-pill-btn"
                onClick={() => playTrack(tracks[0], trackIds)}
              >
                <Play size={16} weight="fill" />
                <span>Play Tracks</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="home-section">
        <SectionHeader title="Tracks" />
        <LibraryGrid
          songs={tracks}
          queueIds={trackIds}
          emptyTitle="No tracks listed yet"
        />
      </section>

      {artistAlbums.length > 0 && (
        <section className="home-section">
          <SectionHeader title="Collections" />
          <div className="albums-grid">
            {artistAlbums.map((album) => (
              <AlbumCard key={album.id} album={album} subtitle={album.year} />
            ))}
          </div>
        </section>
      )}

      <section className="home-section">
        <SectionHeader title="More Creators" />
        <div className="artists-directory-grid">
          {relatedArtists.map((rel) => (
            <ArtistCard key={rel.id} artist={rel} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default ArtistDetail;
