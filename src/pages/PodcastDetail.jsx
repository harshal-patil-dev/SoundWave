import { useParams, useNavigate } from "react-router-dom";
import { Play, Pause, ArrowLeft, DotsThreeVertical } from "@phosphor-icons/react";
import SectionHeader from "../components/common/SectionHeader";
import CoverImage from "../components/common/CoverImage";
import { useMusic } from "../context/MusicContext";
import {
  formatDurationSummary,
  getPodcastById,
  getEpisodesByPodcast,
} from "../services/musicService";
import { formatTime } from "../utils/formatTime";

const SPEEDS = [1, 1.25, 1.5, 2];

function PodcastDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    currentTrack,
    isPlaying,
    playTrack,
    playbackRate,
    setPlaybackRate,
    openContextMenu,
  } = useMusic();

  const show = getPodcastById(id);

  if (!show) {
    return (
      <div className="empty-library">
        <h3>Podcast show not found</h3>
        <button
          type="button"
          className="primary-pill-btn"
          onClick={() => navigate("/explore?tab=Podcast")}
        >
          Browse Podcasts
        </button>
      </div>
    );
  }

  const episodes = getEpisodesByPodcast(show.id);
  const episodeIds = episodes.map((e) => e.id);
  const totalSeconds = episodes.reduce((sum, e) => sum + (e.duration || 0), 0);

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
          <CoverImage src={show.cover} alt={show.title} loading="eager" />
        </div>

        <div className="detail-hero-meta">
          <span className="meta-kicker">
            {show.category} · {episodes.length}{" "}
            {episodes.length === 1 ? "Episode" : "Episodes"} ·{" "}
            {formatDurationSummary(totalSeconds)}
          </span>
          <h1>{show.title}</h1>
          <p>{show.description}</p>

          <div className="detail-actions">
            {episodes[0] && (
              <button
                type="button"
                className="primary-pill-btn"
                onClick={() => playTrack(episodes[0], episodeIds)}
              >
                <Play size={16} weight="fill" />
                <span>Play Latest Episode</span>
              </button>
            )}

            <div className="speed-control" role="group" aria-label="Podcast speed">
              {SPEEDS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  className={playbackRate === spd ? "active" : ""}
                  onClick={() => setPlaybackRate(spd)}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section className="home-section">
        <SectionHeader
          title="Episodes"
          subtitle={`${episodes.length} local episodes · Adjust playback speed above`}
        />

        <div className="episodes-list">
          {episodes.map((ep) => {
            const isCurrent = currentTrack?.id === ep.id;
            const isEpPlaying = isCurrent && isPlaying;
            return (
              <div
                key={ep.id}
                className={`episode-card ${isCurrent ? "active-track" : ""}`}
                onContextMenu={(e) => openContextMenu(e, ep)}
              >
                <button
                  type="button"
                  className="episode-play-circle"
                  onClick={() => playTrack(ep, episodeIds)}
                  aria-label={isEpPlaying ? `Pause ${ep.title}` : `Play ${ep.title}`}
                >
                  {isEpPlaying ? (
                    <Pause size={18} weight="fill" />
                  ) : (
                    <Play size={18} weight="fill" />
                  )}
                </button>

                <div className="episode-body">
                  <h3>{ep.title}</h3>
                  <p>{ep.description}</p>
                  <span className="episode-meta tabular-nums">
                    {ep.artist} · {formatTime(ep.duration)}
                  </span>
                </div>

                <button
                  type="button"
                  className="song-action-btn"
                  onClick={(e) => openContextMenu(e, ep)}
                  aria-label="More options"
                >
                  <DotsThreeVertical size={19} weight="bold" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default PodcastDetail;
