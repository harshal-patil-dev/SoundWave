import { useNavigate } from "react-router-dom";
import CoverImage from "../../components/common/CoverImage";

function ArtistCard({ artist }) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      className="artist-card"
      onClick={() => navigate(`/artist/${artist.id}`)}
    >
      <CoverImage
        className="artist-image"
        src={artist.image}
        alt={artist.name}
        rounded
      />

      <div className="artist-info">
        <h3 className="truncate-line">{artist.name}</h3>
        <p className="truncate-line">{artist.category}</p>
      </div>

      <span className="artist-arrow" aria-hidden="true">
        ›
      </span>
    </button>
  );
}

export default ArtistCard;
