import { useNavigate } from "react-router-dom";
import { Play } from "@phosphor-icons/react";
import CoverImage from "../../components/common/CoverImage";
import { useMusic } from "../../context/MusicContext";
import { getTracksByAlbum } from "../../services/musicService";

function AlbumCard({ album, subtitle }) {
  const navigate = useNavigate();
  const { playTrack } = useMusic();
  const tracks = getTracksByAlbum(album.id);

  const openAlbum = () => navigate(`/album/${album.id}`);
  const metaSubtitle =
    subtitle ??
    `${album.artist} · ${tracks.length} ${
      tracks.length === 1 ? "track" : "tracks"
    }`;

  return (
    <div
      className="album-card"
      onClick={openAlbum}
      role="button"
      tabIndex={0}
      aria-label={`${album.title} — ${metaSubtitle}`}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openAlbum();
        }
      }}
    >
      <div className="album-card-media">
        <CoverImage src={album.cover} alt={album.title} />
        {tracks.length > 0 && (
          <button
            type="button"
            className="album-play-fab"
            aria-label={`Play ${album.title}`}
            onClick={(e) => {
              e.stopPropagation();
              playTrack(
                tracks[0],
                tracks.map((t) => t.id)
              );
            }}
          >
            <Play size={16} weight="fill" />
          </button>
        )}
      </div>
      <div className="album-card-meta">
        <h3 className="truncate-line">{album.title}</h3>
        <p className="truncate-line">{metaSubtitle}</p>
      </div>
    </div>
  );
}

export default AlbumCard;
