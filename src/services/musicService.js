import collectionFeaturedImg from "../assets/images/collection-featured-mp3-uploads.webp";
import collectionNastelbomImg from "../assets/images/collection-nastelbom-mp3.webp";
import collectionCreatorImg from "../assets/images/collection-creator-mp3-archive.webp";
import collectionSynthImg from "../assets/images/collection-synthetic-wav-fallbacks.webp";

import trackVibemodeImg from "../assets/images/track-vibemode-581670.webp";
import trackAlexMorganImg from "../assets/images/track-alex-morgan-578487.webp";
import trackNastelbom638568Img from "../assets/images/track-nastelbom-638568.webp";
import trackNastelbom617067Img from "../assets/images/track-nastelbom-617067.webp";
import trackSubClairImg from "../assets/images/track-sub-clair-635978.webp";
import trackNastelbom638580Img from "../assets/images/track-nastelbom-638580.webp";
import trackLoksiiImg from "../assets/images/track-loksii-211881.webp";
import trackStudioKolomnaImg from "../assets/images/track-studiokolomna-632665.webp";

import trackSynth01Img from "../assets/images/track-synthetic-wav-01.webp";
import trackSynth02Img from "../assets/images/track-synthetic-wav-02.webp";
import trackSynth03Img from "../assets/images/track-synthetic-wav-03.webp";

import podcastFeedAImg from "../assets/images/podcast-feed-a.webp";
import podcastFeedBImg from "../assets/images/podcast-feed-b.webp";
import mixDailyCrimsonImg from "../assets/images/mix-daily-crimson.webp";
import mixUploadedRotationImg from "../assets/images/mix-uploaded-rotation.webp";

const STORAGE_KEY = "soundwave_state_v1";

function createArtistSvgAvatar(initials, bg1, bg2, accent, ring) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
    <defs>
      <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#ag)"/>
    <circle cx="192" cy="48" r="68" fill="${accent}" fill-opacity="0.3"/>
    <circle cx="46" cy="196" r="58" fill="${ring}" fill-opacity="0.24"/>
    <path d="M24 148 Q72 116 120 148 T216 148" fill="none" stroke="#ffffff" stroke-opacity="0.2" stroke-width="4" stroke-linecap="round"/>
    <circle cx="120" cy="120" r="88" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
    <text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="68" letter-spacing="-2">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const FEATURED_RELEASE = {
  id: "featured-vibemode-581670",
  trackId: "track-neon-pulse",
  badge: "Featured Release",
  title: "vibemode · Local Track",
  artist: "vibemode",
  artistId: "artist-vibemode",
  subtitle: "Curated royalty-free MP3 release by vibemode · #581670.",
  image: trackVibemodeImg,
};

export const ARTISTS = [
  {
    id: "artist-vibemode",
    name: "vibemode",
    category: "1 Local MP3",
    genre: "Royalty-Free",
    bio: "Independent creator featured with local track #581670 in the SoundWave catalog.",
    image: createArtistSvgAvatar("VM", "#AB140B", "#FF4D2E", "#FDBA74", "#FFE4DE"),
  },
  {
    id: "artist-alex-morgan",
    name: "Alex Morgan",
    category: "1 Local MP3",
    genre: "Royalty-Free",
    bio: "Independent creator featured with local track #578487 in the SoundWave catalog.",
    image: createArtistSvgAvatar("AM", "#9F1239", "#F43F5E", "#FDE047", "#FFE4DE"),
  },
  {
    id: "artist-nastelbom",
    name: "Nastelbom",
    category: "3 Local MP3s",
    genre: "Royalty-Free",
    bio: "Independent creator with three royalty-free MP3 releases (#638568, #617067, and #638580).",
    image: createArtistSvgAvatar("NB", "#1D4ED8", "#6366F1", "#38BDF8", "#E0E7FF"),
  },
  {
    id: "artist-sub-clair",
    name: "sub_clair",
    category: "1 Local MP3",
    genre: "Royalty-Free",
    bio: "Independent creator featured with local track #635978 in the SoundWave catalog.",
    image: createArtistSvgAvatar("SC", "#0F766E", "#0284C7", "#67E8F9", "#CCFBF1"),
  },
  {
    id: "artist-loksii",
    name: "Loksii",
    category: "1 Local MP3",
    genre: "Royalty-Free",
    bio: "Independent creator featured with local track #211881 in the SoundWave catalog.",
    image: createArtistSvgAvatar("LK", "#B45309", "#F59E0B", "#FEF08A", "#FEF3C7"),
  },
  {
    id: "artist-studiokolomna",
    name: "StudioKolomna",
    category: "1 Local MP3",
    genre: "Royalty-Free",
    bio: "Independent creator featured with local track #632665 in the SoundWave catalog.",
    image: createArtistSvgAvatar("SK", "#6D28D9", "#DB2777", "#F9A8D4", "#F3E8FF"),
  },
  {
    id: "artist-synth",
    name: "SoundWave Synth",
    category: "3 Synthetic Demos",
    genre: "Synthetic",
    bio: "Procedural Web Audio synthesizer generating playable offline reference audio.",
    image: createArtistSvgAvatar("SW", "#047857", "#10B981", "#A7F3D0", "#D1FAE5"),
  },
];

export const ALBUMS = [
  {
    id: "album-featured-uploads",
    title: "Featured MP3 Uploads",
    artist: "vibemode & Alex Morgan",
    artistId: "artist-vibemode",
    year: "Local MP3",
    genre: "Royalty-Free",
    cover: collectionFeaturedImg,
    accentHex: "#6D28D9",
    description:
      "Curated local royalty-free MP3 releases by vibemode (#581670) and Alex Morgan (#578487).",
  },
  {
    id: "album-nastelbom-uploads",
    title: "Nastelbom MP3 Collection",
    artist: "Nastelbom",
    artistId: "artist-nastelbom",
    year: "Local MP3",
    genre: "Royalty-Free",
    cover: collectionNastelbomImg,
    accentHex: "#BE185D",
    description:
      "Three local royalty-free MP3 tracks produced by Nastelbom (#638568, #617067, and #638580).",
  },
  {
    id: "album-creator-uploads",
    title: "Creator MP3 Archive",
    artist: "sub_clair, Loksii & StudioKolomna",
    artistId: "artist-sub-clair",
    year: "Local MP3",
    genre: "Royalty-Free",
    cover: collectionCreatorImg,
    accentHex: "#B45309",
    description:
      "Independent royalty-free MP3 uploads by sub_clair (#635978), Loksii (#211881), and StudioKolomna (#632665).",
  },
  {
    id: "album-synthetic-fallback",
    title: "Synthetic WAV Fallbacks",
    artist: "SoundWave Synth",
    artistId: "artist-synth",
    year: "Procedural WAV",
    genre: "Synthetic",
    cover: collectionSynthImg,
    accentHex: "#047857",
    description:
      "Procedural Web Audio tracks synthesized locally for seamless offline playback.",
  },
];

export const PODCASTS = [
  {
    id: "pod-sound-craft",
    title: "Uploaded Podcasts — Feed A",
    host: "Local Spoken Feed",
    category: "Podcast",
    cover: podcastFeedAImg,
    accentHex: "#9A3412",
    description:
      "Digital news research and medical science immunity discussions.",
  },
  {
    id: "pod-form-frequency",
    title: "Uploaded Podcasts — Feed B",
    host: "Local Spoken Feed",
    category: "Podcast",
    cover: podcastFeedBImg,
    accentHex: "#0F766E",
    description:
      "Human-computer interface studies and conversations on AI ethics.",
  },
];

export const TRACKS = [
  // 8 Real Music MP3s (exact durations verified via ffprobe; titles/artists reflect verified filename handles).
  // `lyricsUrl` points to each track's verified `.lrc` file in `public/lyrics/`.
  {
    id: "track-neon-pulse",
    type: "song",
    title: "vibemode · Local Track",
    assetId: "#581670",
    artist: "vibemode",
    artistId: "artist-vibemode",
    album: "Featured MP3 Uploads",
    albumId: "album-featured-uploads",
    genre: "Royalty-Free",
    mood: "Audio",
    duration: 81,
    audioUrl: "/audio/vibemode-no-copyright-music-581670.mp3",
    lyricsUrl: "/lyrics/track-neon-pulse.lrc",
    cover: trackVibemodeImg,
    accentHex: "#C2410C",
    lyrics: [],
  },
  {
    id: "track-crimson-tide",
    type: "song",
    title: "Alex Morgan · Local Track",
    assetId: "#578487",
    artist: "Alex Morgan",
    artistId: "artist-alex-morgan",
    album: "Featured MP3 Uploads",
    albumId: "album-featured-uploads",
    genre: "Royalty-Free",
    mood: "Audio",
    duration: 133,
    audioUrl: "/audio/alex-morgan-no-copyright-music-578487.mp3",
    lyricsUrl: "/lyrics/alex-morgan-no-copyright-music-578487.lrc",
    cover: trackAlexMorganImg,
    accentHex: "#B45309",
    lyrics: [],
  },
  {
    id: "track-velvet-voltage",
    type: "song",
    title: "Nastelbom · Local Track 1",
    assetId: "#638568",
    artist: "Nastelbom",
    artistId: "artist-nastelbom",
    album: "Nastelbom MP3 Collection",
    albumId: "album-nastelbom-uploads",
    genre: "Royalty-Free",
    mood: "Audio",
    duration: 164,
    audioUrl: "/audio/nastelbom-no-copyright-music-638568.mp3",
    lyricsUrl: "/lyrics/nastelbom-no-copyright-music-638568.lrc",
    cover: trackNastelbom638568Img,
    accentHex: "#B45309",
    lyrics: [],
  },
  {
    id: "track-ruby-static",
    type: "song",
    title: "Nastelbom · Local Track 2",
    assetId: "#617067",
    artist: "Nastelbom",
    artistId: "artist-nastelbom",
    album: "Nastelbom MP3 Collection",
    albumId: "album-nastelbom-uploads",
    genre: "Royalty-Free",
    mood: "Audio",
    duration: 113,
    audioUrl: "/audio/nastelbom-no-copyright-music-617067.mp3",
    lyricsUrl: "/lyrics/nastelbom-no-copyright-music-617067.lrc",
    cover: trackNastelbom617067Img,
    accentHex: "#9A3412",
    lyrics: [],
  },
  {
    id: "track-cobalt-glass",
    type: "song",
    title: "sub_clair · Local Track",
    assetId: "#635978",
    artist: "sub_clair",
    artistId: "artist-sub-clair",
    album: "Creator MP3 Archive",
    albumId: "album-creator-uploads",
    genre: "Royalty-Free",
    mood: "Audio",
    duration: 136,
    audioUrl: "/audio/sub_clair-no-copyright-music-635978.mp3",
    lyricsUrl: "/lyrics/sub_clair-no-copyright-music-635978.lrc",
    cover: trackSubClairImg,
    accentHex: "#0284C7",
    lyrics: [],
  },
  {
    id: "track-after-hours",
    type: "song",
    title: "Nastelbom · Local Track 3",
    assetId: "#638580",
    artist: "Nastelbom",
    artistId: "artist-nastelbom",
    album: "Nastelbom MP3 Collection",
    albumId: "album-nastelbom-uploads",
    genre: "Royalty-Free",
    mood: "Audio",
    duration: 132,
    audioUrl: "/audio/nastelbom-no-copyright-music-638580.mp3",
    lyricsUrl: "/lyrics/nastelbom-no-copyright-music-638580.lrc",
    cover: trackNastelbom638580Img,
    accentHex: "#D97706",
    lyrics: [],
  },
  {
    id: "track-brass-lantern",
    type: "song",
    title: "Loksii · Local Track",
    assetId: "#211881",
    artist: "Loksii",
    artistId: "artist-loksii",
    album: "Creator MP3 Archive",
    albumId: "album-creator-uploads",
    genre: "Royalty-Free",
    mood: "Audio",
    duration: 131,
    audioUrl: "/audio/loksii-no-copyright-music-211881.mp3",
    lyricsUrl: "/lyrics/loksii-no-copyright-music-211881.lrc",
    cover: trackLoksiiImg,
    accentHex: "#991B1B",
    lyrics: [],
  },
  {
    id: "track-desert-twilight",
    type: "song",
    title: "StudioKolomna · Local Track",
    assetId: "#632665",
    artist: "StudioKolomna",
    artistId: "artist-studiokolomna",
    album: "Creator MP3 Archive",
    albumId: "album-creator-uploads",
    genre: "Royalty-Free",
    mood: "Audio",
    duration: 131,
    audioUrl: "/audio/studiokolomna-no-copyright-music-632665.mp3",
    lyricsUrl: "/lyrics/studiokolomna-no-copyright-music-632665.lrc",
    cover: trackStudioKolomnaImg,
    accentHex: "#EA580C",
    lyrics: [],
  },
  // 3 Synthetic WAV Fallback Tracks (instrumental procedural Web Audio; no MP3 file or lyrics)
  {
    id: "track-mahogany-groove",
    type: "song",
    title: "Synthetic Demo 01",
    assetId: "Procedural WAV",
    artist: "SoundWave Synth",
    artistId: "artist-synth",
    album: "Synthetic WAV Fallbacks",
    albumId: "album-synthetic-fallback",
    genre: "Synthetic",
    mood: "Fallback",
    duration: 48,
    audioUrl: null,
    cover: trackSynth01Img,
    accentHex: "#0F766E",
    synthProfile: {
      style: "jazz",
      bpm: 90,
      chords: [
        [65, 69, 72, 76],
        [62, 65, 69, 72],
        [60, 64, 67, 71],
        [57, 60, 64, 67],
      ],
      melody: [0, 4, 7, 11, 7, 5, 4, 0],
    },
    lyrics: [],
  },
  {
    id: "track-paper-satellites",
    type: "song",
    title: "Synthetic Demo 02",
    assetId: "Procedural WAV",
    artist: "SoundWave Synth",
    artistId: "artist-synth",
    album: "Synthetic WAV Fallbacks",
    albumId: "album-synthetic-fallback",
    genre: "Synthetic",
    mood: "Fallback",
    duration: 46,
    audioUrl: null,
    cover: trackSynth02Img,
    accentHex: "#047857",
    synthProfile: {
      style: "acoustic",
      bpm: 110,
      chords: [
        [62, 66, 69, 74],
        [59, 62, 66, 69],
        [55, 59, 62, 67],
        [57, 61, 64, 69],
      ],
      melody: [0, 2, 4, 7, 9, 12, 9, 7],
    },
    lyrics: [],
  },
  {
    id: "track-quiet-harbor",
    type: "song",
    title: "Synthetic Demo 03",
    assetId: "Procedural WAV",
    artist: "SoundWave Synth",
    artistId: "artist-synth",
    album: "Synthetic WAV Fallbacks",
    albumId: "album-synthetic-fallback",
    genre: "Synthetic",
    mood: "Fallback",
    duration: 50,
    audioUrl: null,
    cover: trackSynth03Img,
    accentHex: "#1D4ED8",
    synthProfile: {
      style: "acoustic",
      bpm: 78,
      chords: [
        [60, 64, 67, 71],
        [55, 59, 62, 67],
        [57, 60, 64, 67],
        [53, 57, 60, 64],
      ],
      melody: [0, 4, 7, 9, 7, 4, 2, 0],
    },
    lyrics: [],
  },
  // 4 Real Podcast MP3 Episodes (spoken-word feeds; synchronized LRC transcripts in `public/transcripts/` + optional `chapters`)
  {
    id: "pod-ep-1",
    type: "podcast",
    title: "RISJ Digital News · Ep. 5 (Robertson)",
    assetId: "2026-07-13",
    artist: "Feed A · Jul 13, 2026",
    showId: "pod-sound-craft",
    album: "Uploaded Podcasts — Feed A",
    genre: "Podcast",
    mood: "Spoken",
    duration: 1353,
    audioUrl: "/podcasts/2026-07-13-risj-dnr26-ep5-robertson.mp3",
    transcriptUrl: "/transcripts/2026-07-13-risj-dnr26-ep5-robertson.lrc",
    cover: podcastFeedAImg,
    accentHex: "#AB140B",
    description: "Digital news report episode 5 · Robertson (2026-07-13).",
    chapters: [],
  },
  {
    id: "pod-ep-2",
    type: "podcast",
    title: "MedSci Immunity · Cell Identity (Rufus)",
    assetId: "2026-06-18",
    artist: "Feed A · Jun 18, 2026",
    showId: "pod-sound-craft",
    album: "Uploaded Podcasts — Feed A",
    genre: "Podcast",
    mood: "Spoken",
    duration: 1274,
    audioUrl: "/podcasts/2026-06-18-medsci-immunity-cell_ident-rufus.mp3",
    transcriptUrl: "/transcripts/2026-06-18-medsci-immunity-cell_ident-rufus.lrc",
    cover: podcastFeedAImg,
    accentHex: "#9A3412",
    description:
      "Medical science episode on immunity and cell identity · Rufus (2026-06-18).",
    chapters: [],
  },
  {
    id: "pod-ep-3",
    type: "podcast",
    title: "Human Interface · S2 Ep. 05 (Skills)",
    assetId: "2026-07-23",
    artist: "Feed B · Jul 23, 2026",
    showId: "pod-form-frequency",
    album: "Uploaded Podcasts — Feed B",
    genre: "Podcast",
    mood: "Spoken",
    duration: 1976,
    audioUrl: "/podcasts/2026-07-23-internet-human-interface-s2_ep05-skills.mp3",
    transcriptUrl: "/transcripts/2026-07-23-internet-human-interface-s2_ep05-skills.lrc",
    cover: podcastFeedBImg,
    accentHex: "#0F766E",
    description:
      "Internet & human interface series, season 2 episode 5 · Skills (2026-07-23).",
    chapters: [],
  },
  {
    id: "pod-ep-4",
    type: "podcast",
    title: "Ethics & AI (Véliz)",
    assetId: "2026-02-05",
    artist: "Feed B · Feb 5, 2026",
    showId: "pod-form-frequency",
    album: "Uploaded Podcasts — Feed B",
    genre: "Podcast",
    mood: "Spoken",
    duration: 3031,
    audioUrl: "/podcasts/2026-02-05-ethics_ai-veliz.mp3",
    transcriptUrl: "/transcripts/2026-02-05-ethics_ai-veliz.lrc",
    cover: podcastFeedBImg,
    accentHex: "#065F46",
    description: "AI ethics conversation · Véliz (2026-02-05).",
    chapters: [],
  },
];

export const DEFAULT_PLAYLISTS = [
  {
    id: "pl-crimson-favorites",
    name: "Royalty-Free Highlights",
    description: "Curated selection of uploaded local MP3 tracks.",
    songIds: [
      "track-neon-pulse",
      "track-crimson-tide",
      "track-cobalt-glass",
      "track-desert-twilight",
    ],
    createdAt: "2026-11-20T10:00:00.000Z",
  },
  {
    id: "pl-deep-focus",
    name: "Audio & Podcast Mix",
    description: "Mixed local MP3 tracks, podcast episode, and synthetic demo.",
    songIds: [
      "track-brass-lantern",
      "track-velvet-voltage",
      "track-quiet-harbor",
      "pod-ep-1",
    ],
    createdAt: "2026-11-22T15:30:00.000Z",
  },
];

export function formatDurationSummary(totalSeconds = 0) {
  const safe = Math.max(0, Math.round(totalSeconds));
  const totalMinutes = Math.round(safe / 60);
  if (totalMinutes < 60) {
    return `${Math.max(1, totalMinutes)} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`;
}

export function getTrackSubtitle(track) {
  if (!track) return "";
  if (track.subtitle) return track.subtitle;
  if (track.type === "podcast") {
    return track.description || "Spoken-Word Podcast Episode";
  }
  if (!track.audioUrl || track.genre === "Synthetic") {
    return "Synthetic Audio Demo · Procedural Web Audio";
  }
  return track.assetId
    ? `Royalty-Free Music · Release ${track.assetId}`
    : "Royalty-Free Music";
}

export function getTrackById(id) {
  return TRACKS.find((t) => t.id === id) || null;
}

export function getArtistById(id) {
  return ARTISTS.find((a) => a.id === id) || null;
}

export function getAlbumById(id) {
  return ALBUMS.find((a) => a.id === id) || null;
}

export function getPodcastById(id) {
  return PODCASTS.find((p) => p.id === id) || null;
}

export function getTracksByAlbum(albumId) {
  return TRACKS.filter((t) => t.albumId === albumId);
}

export function getTracksByArtist(artistId) {
  return TRACKS.filter((t) => t.artistId === artistId);
}

export function getEpisodesByPodcast(showId) {
  return TRACKS.filter((t) => t.type === "podcast" && t.showId === showId);
}

export function getPlaylistCover(playlist) {
  if (!playlist || !playlist.songIds?.length) return null;
  const firstTrack = getTrackById(playlist.songIds[0]);
  return firstTrack?.cover || null;
}

export function getMadeForYouMixes(likedIds = [], recentlyPlayedIds = []) {
  const likedTracks = likedIds.map(getTrackById).filter(Boolean);
  const recentTracks = recentlyPlayedIds.map(getTrackById).filter(Boolean);
  const seedGenres = new Set([
    ...likedTracks.map((t) => t.genre),
    ...recentTracks.map((t) => t.genre),
  ]);

  const primaryMixTracks = TRACKS.filter(
    (t) => t.type === "song" && (seedGenres.size === 0 || seedGenres.has(t.genre))
  );
  const mix1Ids = (
    primaryMixTracks.length >= 3
      ? primaryMixTracks
      : TRACKS.filter((t) => t.type === "song")
  )
    .slice(0, 5)
    .map((t) => t.id);

  const creatorIds = TRACKS.filter((t) => t.type === "song" && t.audioUrl)
    .slice(3, 8)
    .map((t) => t.id);

  const podcastAndMusicIds = [
    ...TRACKS.filter((t) => t.type === "podcast")
      .slice(0, 2)
      .map((t) => t.id),
    ...TRACKS.filter((t) => t.type === "song" && t.audioUrl)
      .slice(0, 3)
      .map((t) => t.id),
  ];

  const favoriteArtist =
    recentTracks[0]?.artist || likedTracks[0]?.artist || "vibemode";

  return [
    {
      id: "mix-daily-crimson",
      title: "Daily Listening Mix",
      subtitle:
        seedGenres.size > 0
          ? `Built from your ${Array.from(seedGenres).slice(0, 2).join(" & ")} history`
          : `Inspired by ${favoriteArtist} and more`,
      cover: mixDailyCrimsonImg,
      trackIds: mix1Ids,
    },
    {
      id: "mix-late-night",
      title: "Uploaded MP3 Rotation",
      subtitle: "Nastelbom, sub_clair, Loksii & StudioKolomna",
      cover: mixUploadedRotationImg,
      trackIds: creatorIds,
    },
    {
      id: "mix-studio-dispatch",
      title: "Podcasts & Creator Picks",
      subtitle: "Spoken episodes paired with local tracks",
      cover: podcastFeedBImg,
      trackIds: podcastAndMusicIds,
    },
  ];
}

export function searchCatalog(query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) {
    return { songs: [], podcasts: [], artists: [], albums: [] };
  }
  return {
    songs: TRACKS.filter(
      (t) =>
        t.type === "song" &&
        (t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q) ||
          t.genre.toLowerCase().includes(q) ||
          (t.assetId && t.assetId.toLowerCase().includes(q)) ||
          (t.audioUrl && t.audioUrl.toLowerCase().includes(q)))
    ),
    podcasts: TRACKS.filter(
      (t) =>
        t.type === "podcast" &&
        (t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          (t.assetId && t.assetId.toLowerCase().includes(q)) ||
          (t.audioUrl && t.audioUrl.toLowerCase().includes(q)))
    ),
    artists: ARTISTS.filter(
      (a) => a.name.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q)
    ),
    albums: ALBUMS.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.artist.toLowerCase().includes(q) ||
        a.genre.toLowerCase().includes(q)
    ),
  };
}

export function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function savePersistedState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function clearPersistedState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
