import { useParams, useNavigate } from "react-router-dom";
import { Play, Shuffle, ArrowLeft } from "@phosphor-icons/react";
import LibraryGrid from "../features/library/LibraryGrid";
import SectionHeader from "../components/common/SectionHeader";
import CoverImage from "../components/common/CoverImage";
import { useMusic } from "../context/MusicContext";
import {
  getAlbumById,
  getTracksByAlbum,
  getTrackById,
} from "../services/musicService";
import { formatTime } from "../utils/formatTime";

function AlbumDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playTrack } = useMusic();

  const album = getAlbumById(id);

  if (!album) {
    return (
      <div className="empty-library">
        <h3>Collection not found</h3>
        <button
          type="button"
          className="primary-pill-btn"
          onClick={() => navigate("/library?tab=albums")}
        >
          Browse Collections
        </button>
      </div>
    );
  }

  const tracks = getTracksByAlbum(album.id);
  const trackIds = tracks.map((t) => t.id);
  const totalSeconds = tracks.reduce((sum, t) => sum + (t.duration || 0), 0);

  const handleShufflePlay = () => {
    if (trackIds.length === 0) return;
    const shuffled = [...trackIds].sort(() => Math.random() - 0.5);
    const first = getTrackById(shuffled[0]);
    if (first) playTrack(first, shuffled);
  };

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
        <div className="detail-cover-box">
          <CoverImage src={album.cover} alt={album.title} loading="eager" />
        </div>

        <div className="detail-hero-meta">
          <span className="meta-kicker">
            Collection · {album.genre} · {album.year}
          </span>
          <h1>{album.title}</h1>
          <p>{album.description}</p>
          <div className="detail-stats tabular-nums">
            <button
              type="button"
              className="inline-link-btn strong"
              onClick={() => navigate(`/artist/${album.artistId}`)}
            >
              {album.artist}
            </button>
            <span> · {tracks.length} tracks</span>
            <span> · {formatTime(totalSeconds)}</span>
          </div>

          <div className="detail-actions">
            {tracks[0] && (
              <button
                type="button"
                className="primary-pill-btn"
                onClick={() => playTrack(tracks[0], trackIds)}
              >
                <Play size={16} weight="fill" />
                <span>Play All</span>
              </button>
            )}
            {tracks.length > 1 && (
              <button
                type="button"
                className="secondary-btn"
                onClick={handleShufflePlay}
              >
                <Shuffle size={16} />
                <span>Shuffle</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="home-section">
        <SectionHeader title="Tracklist" />
        <LibraryGrid songs={tracks} queueIds={trackIds} />
      </section>
    </div>
  );
}

export default AlbumDetail;
