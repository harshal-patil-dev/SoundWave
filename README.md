<div align="center">

<img src="public/images/soundwave-logo.png" alt="SoundWave Logo" width="140"/>

# SoundWave

**Your Music, Your World.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-soundwave--glynac.vercel.app-AB140B?style=for-the-badge&logo=vercel&logoColor=white)](https://soundwave-glynac.vercel.app/)
[![GitHub Repo](https://img.shields.io/badge/GitHub-harshal--patil--dev%2FSoundWave-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/harshal-patil-dev/SoundWave)

![React](https://img.shields.io/badge/React-19.x-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=flat-square&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7.x-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Web Audio API](https://img.shields.io/badge/Web_Audio_API-Real--time-AB140B?style=flat-square)
![Media Session API](https://img.shields.io/badge/Media_Session_API-Integrated-333333?style=flat-square)
![localStorage](https://img.shields.io/badge/Persistence-localStorage-F7A81D?style=flat-square&logo=googlechrome&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-10.x-4B32C3?style=flat-square&logo=eslint&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-AB140B?style=flat-square)

</div>

---

SoundWave is a frontend music and podcast streaming web application built with React and Vite. Its objective is to provide a responsive, uninterrupted audio listening experience with persistent playback across pages, queue and playlist management, catalog discovery, real-time Web Audio visualization, and browser-based persistence.

- **Repository:** [github.com/harshal-patil-dev/SoundWave](https://github.com/harshal-patil-dev/SoundWave)
- **Live Demo:** [soundwave-glynac.vercel.app](https://soundwave-glynac.vercel.app/)
- **Demo Video (Loom / MP4):** `[Add Loom / MP4 Demo Link Here]`

---

## 📑 Table of Contents

- [Project Overview & Objectives](#-project-overview--objectives)
- [Features](#-actual-implemented-features)
  - [Playback & Persistent Player](#playback--persistent-player)
  - [Recently Played & Listening History](#recently-played--listening-history)
  - [Skeleton Loading States](#-meaningful-skeleton-loading-states)
  - [Queue & Playlist Management](#queue--playlist-management)
  - [Discovery, Search & Detail Views](#discovery-search--detail-views)
  - [Lyrics, Transcripts & Instrumental Detection](#-synchronized-lyrics-instrumental-detection--podcast-transcripts)
  - [Visualizer, Theme & Accessibility](#-audio-visualizer-scoped-adaptive-theme--accessibility)
- [Tech Stack](#-tech-stack)
- [Installation & Run Commands](#-installation--run-commands)
- [Project Folder Structure](#-project-folder-structure)
- [Keyboard Shortcuts](#-keyboard-shortcuts)
- [localStorage Persistence Details](#-localstorage-persistence-details)
- [Audio, Lyrics & Podcast Assets](#-audio-lyrics--podcast-assets)
- [Known Limitations & Scope](#-known-limitations--scope)
- [Connect with Me](#-connect-with-me)

---

## 🎯 Project Overview & Objectives

- Deliver continuous HTML5 `<audio>` playback across all routes via a single persistent player state (`MusicContext` + `useAudioPlayer`).
- Support both royalty-free music tracks and spoken-word podcast episodes with adjustable playback speeds (`1x`–`2x`), shuffle, repeat (`off` / `all` / `one`), volume/mute, and Media Session controls.
- Maintain a consistent warm cream (`#FFF8F0`) and crimson (`#AB140B`) global visual identity while dynamically extracting cover-art palettes strictly inside the Expanded Player stage.
- Keep user interactions responsive with `localStorage` persistence, accessible modal/drawer focus management, keyboard shortcuts, and genuine asynchronous loading states.

---

## ✨ Actual Implemented Features

### Playback & Persistent Player

- **Persistent Mini Player (`PlayerBar`) & Expanded Player (`ExpandedPlayer`):** Uninterrupted audio playback when navigating between pages, with play/pause, previous/next, seek scrubber, volume slider, mute toggle, playback speed (`1x`, `1.25x`, `1.5x`, `2x`), shuffle, and repeat (`off`, `all`, `one`).
- **Audio Loading & Buffering States:** Displays real `<audio>` loading/buffering indicators (`isAudioLoading`) in `PlayerBar`, `PlayerControls`, and `ExpandedPlayer`, plus inline retry controls when playback or autoplay errors occur.
- **Media Session API:** Integrates `navigator.mediaSession` track metadata, artwork, playback state, position state, and hardware/OS media key handlers.

### Recently Played & Listening History

- **Recently Played Section on Home (`HomePage.jsx`):** Uses the listening history in `MusicContext` / `localStorage` to display tracks and episodes in reverse chronological order (most recently played first), up to 12 stored items (showing up to 6 on Home).
- **Automatic Deduplication & Position Updates:** Replaying an item moves it to the top of the list instead of creating duplicate entries. Starting playback from track cards, the Featured Release banner, the Mini Player, the Queue, or keyboard shortcuts updates history accurately.
- **Empty State & See All:** Displays a clean empty state when no listening history exists (no hardcoded fake listening history). When history exists, **See All** opens `/library?tab=recent`, which preserves reverse-chronological order alongside search, genre filters, and playback controls.

### 🦴 Meaningful Skeleton Loading States

- **Reusable Skeleton Primitives (`src/components/common/Skeleton.jsx`):** Provides `Skeleton` and `MediaSkeleton` styled with SoundWave's warm cream/crimson shimmer palette (and a dark-stage variant for the Expanded Player), respecting `prefers-reduced-motion`.
- **Asynchronous Artwork Loading (`src/components/common/CoverImage.jsx`):** Renders `MediaSkeleton` inside exact container dimensions while cover artwork is asynchronously fetched/decoded — preventing layout shift and removing the skeleton as soon as `onLoad` or `onError` fires.
- **Zero Fake Delays:** Already-cached or inline images resolve synchronously in `useLayoutEffect` without flashing skeletons, and synchronous local catalog filtering renders immediately without artificial `setTimeout` delays.

### Queue & Playlist Management

- **Interactive Queue (`QueueDrawer` & `QueuePanel`):** Drag-and-drop reordering, move up/down buttons, play next, add to queue, remove item, and clear upcoming tracks.
- **Playlists (`/playlists`, `/playlists/:id`):** Create, rename/edit descriptions, and delete custom playlists; add tracks via drag-and-drop onto playlist cards, the track context menu (`···` or right-click), or quick-add suggestions on `PlaylistDetail`.

### Discovery, Search & Detail Views

- **Home & Explore (`/`, `/explore`):** Featured Release banner, Your Top Artists, Recently Played, Listening Highlights, Podcast Shows, and dynamic **Made for You** mixes built from local liked and recently played history.
- **Library & Instant Search (`/library` + Topbar `SearchBar`):** Live topbar search dropdown and Library filtering by tab (`All Audio`, `Songs`, `Podcasts`, `Liked`, `Recent`, `Collections`, `Artists`), genre, and sort order (`Featured`, `Title A–Z`, `Artist`, `Duration`).
- **Detail Pages:** Dedicated views for Albums/Collections (`/album/:id`), Artists (`/artist/:id`), Podcasts (`/podcast/:id`), and Playlists (`/playlists/:id`).

### 🎤 Synchronized Lyrics, Instrumental Detection & Podcast Transcripts

- **Time-Synced Music Lyrics (`SyncedLyrics.jsx`, `lyricsService.js`, `lrcParser.js`):** Lazily fetches, caches, and parses `.lrc` files from `public/lyrics/` with `AbortController` cancellation, binary-search active cue lookup, accent-tinted active-line highlighting, click-to-seek, automatic center scrolling, and a 5-second manual-scroll pause with **Sync to current line**.
- **Automatic Instrumental Detection (`InstrumentalVisualizer.jsx`):** Automatically detects instrumental LRC markers (`[ti:Instrumental]` / `[Instrumental]`) across instrumental tracks and renders an adaptive, audio-driven canvas visualizer with **Bars** (symmetrical 44-band perceptual frequency spectrum with peak ticks) and **Wave** (zero-crossing-triggered oscilloscope spline with harmonic echo and spectral underlay) modes.
- **Synchronized Podcast Transcripts & Episode Info (`EpisodeInfoPanel.jsx`):** Expands podcast episodes into a 3-tab right panel (**Transcript**, **Episode Info**, **Up Next Queue**) backed by 4 time-synced `.lrc` transcripts in `public/transcripts/`, full-sentence wrapping, click-to-seek, and active-segment highlighting.

### 📊 Audio Visualizer, Scoped Adaptive Theme & Accessibility

- **Web Audio Canvas Visualizers (`AudioVisualizer.jsx` & `InstrumentalVisualizer.jsx`):** Real-time `AnalyserNode` (`fftSize = 512`) visualization rendered on HTML5 `<canvas>` with **Bars** and **Wave** modes driven directly by live frequency and time-domain audio data. Includes smoothed audio analysis, responsive animation handling, smooth pause settling, Safari/iOS-safe `AudioContext` setup and resumption, and `roundRect` fallback.
- **Live Instrumental Visualization:** Instrumental tracks use an audio-driven visualizer with 44 symmetrical frequency bands, peak indicators, a live waveform ribbon, and audio-reactive energy effects. The animation handles temporary zero-size canvas measurements and reduced-motion preferences.
- **Expanded-Player-Only Adaptive Theme (`colorTheme.js`):** Extracts dominant and accent hues from the active track's cover art and applies them exclusively to `.expanded-player-overlay` (toggleable in Settings), leaving the global cream/crimson interface unchanged.
- **Accessible Dialogs & Menus (`useDialogAccessibility.js`):** Portal-mounted overlays with focus trapping, `Escape` dismissal, scroll locking, focus restoration, and background `inert` / `aria-hidden` handling.

---

## 🛠 Tech Stack

| Technology                      | Version / API                      | Role                                                        |
| ------------------------------- | ---------------------------------- | ----------------------------------------------------------- |
| React & React DOM               | `^19.3.1`                          | Component UI & application state                            |
| React Router DOM                | `^7.18.5`                          | Client-side SPA routing                                     |
| Vite                            | `^8.3.5`                           | Dev server & production bundler                             |
| Phosphor Icons                  | `@phosphor-icons/react` `^2.1.10`  | UI, navigation, and player icons                            |
| Modular CSS                     | Custom CSS variables & stylesheets | Cream/crimson theme & responsive layouts                    |
| HTML5 `<audio>` & Web Audio API | `AudioContext`, `AnalyserNode`     | Playback, procedural WAV synthesis, and visualizer analysis |
| HTML5 Canvas 2D                 | `<canvas>`                         | Real-time Bars & Wave audio visualization                   |
| Media Session API               | `navigator.mediaSession`           | OS/browser media controls & metadata                        |
| Web Storage API                 | `localStorage`                     | Browser-local state persistence                             |
| ESLint                          | `^10.13.0`                         | Static linting & React Hooks checks                         |

---

## 🚀 Installation & Run Commands

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Setup & Local Development

```bash
git clone https://github.com/harshal-patil-dev/SoundWave.git
cd SoundWave
npm install
npm run dev
```

The Vite development server starts on `http://localhost:3000` (`vite --host 0.0.0.0 --port 3000`).

### Production Build, Preview & Lint

```bash
npm run build     # Build production assets into dist/
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint across the project
```

---

## 📁 Project Folder Structure

<details>
<summary>📁 Click to expand full folder tree</summary>

```text
SoundWave/
├── public/
│   ├── audio/                    # 8 royalty-free local MP3 music tracks
│   ├── images/
│   │   └── soundwave-logo.png
│   ├── lyrics/                   # 8 music LRC files (synchronized lyrics & instrumental markers)
│   ├── podcasts/                 # 4 local spoken-word podcast MP3 episodes
│   └── transcripts/              # 4 time-synced LRC podcast transcripts
├── src/
│   ├── assets/
│   │   └── images/               # 19 WebP track, collection, mix, and podcast covers
│   ├── components/
│   │   ├── common/
│   │   │   ├── CoverImage.jsx    # Async artwork loader with skeleton & fallback
│   │   │   ├── SectionHeader.jsx
│   │   │   ├── SettingsModal.jsx
│   │   │   ├── Skeleton.jsx      # Reusable cream/crimson & dark skeleton primitives
│   │   │   └── TrackContextMenu.jsx
│   │   └── layout/
│   │       ├── MainLayout.jsx
│   │       ├── PlayerBar.jsx
│   │       ├── Sidebar.jsx
│   │       └── Topbar.jsx
│   ├── context/
│   │   └── MusicContext.jsx      # Global playback, queue, history, playlists & persistence
│   ├── features/
│   │   ├── home/
│   │   │   └── HomePage.jsx
│   │   ├── library/
│   │   │   └── LibraryGrid.jsx
│   │   ├── music/
│   │   │   ├── AlbumCard.jsx
│   │   │   ├── ArtistCard.jsx
│   │   │   └── SongCard.jsx
│   │   ├── player/
│   │   │   ├── AudioVisualizer.jsx
│   │   │   ├── EpisodeInfoPanel.jsx
│   │   │   ├── ExpandedPlayer.jsx
│   │   │   ├── InstrumentalVisualizer.jsx
│   │   │   ├── PlayerControls.jsx
│   │   │   ├── QueueDrawer.jsx
│   │   │   ├── QueuePanel.jsx
│   │   │   └── SyncedLyrics.jsx  # Time-synced lyrics, podcast transcripts & instrumental visualizer trigger
│   │   ├── playlist/
│   │   │   └── PlaylistCard.jsx
│   │   └── search/
│   │       └── SearchBar.jsx
│   ├── hooks/
│   │   ├── useAudioPlayer.js
│   │   └── useDialogAccessibility.js
│   ├── pages/
│   │   ├── AlbumDetail.jsx
│   │   ├── ArtistDetail.jsx
│   │   ├── Explore.jsx
│   │   ├── Home.jsx
│   │   ├── Library.jsx
│   │   ├── NotFound.jsx
│   │   ├── PlaylistDetail.jsx
│   │   ├── Playlists.jsx
│   │   └── PodcastDetail.jsx
│   ├── routes/
│   │   └── AppRoutes.jsx
│   ├── services/
│   │   ├── lyricsService.js      # Lazy LRC & transcript loader with caching & abort support
│   │   └── musicService.js       # Local catalog metadata, mixes & localStorage helpers
│   ├── styles/
│   │   ├── cards.css
│   │   ├── features.css
│   │   ├── home.css
│   │   ├── layout.css
│   │   ├── player.css
│   │   ├── responsive.css
│   │   ├── sidebar.css
│   │   └── topbar.css
│   ├── utils/
│   │   ├── audioSynth.js         # Offline procedural WAV generator
│   │   ├── colorTheme.js         # Artwork palette extractor for Expanded Player
│   │   ├── formatTime.js
│   │   └── lrcParser.js          # LRC timestamp parser, instrumental detector & binary search
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── bun.lock
├── eslint.config.js
├── index.html
├── metadata.json
├── package.json
├── vite.config.js
└── README.md
```

</details>

---

## ⌨️ Keyboard Shortcuts

Active globally outside text inputs, open context menus, and settings dialogs (press `?` to view inside Settings):

| Shortcut                         | Action                                      |
| -------------------------------- | ------------------------------------------- |
| `Space`                          | Play / Pause                                |
| `Left` / `J`                     | Seek backward 5s                            |
| `Right` / `L`                    | Seek forward 5s                             |
| `Shift + Left` / `Shift + Right` | Previous / Next track                       |
| `Up` / `Down`                    | Volume up / down (5% step)                  |
| `M`                              | Mute / Unmute                               |
| `S`                              | Toggle Shuffle                              |
| `R`                              | Cycle Repeat mode (`off` / `all` / `one`)   |
| `F`                              | Toggle Expanded Player                      |
| `Q`                              | Toggle Queue drawer                         |
| `?`                              | Open Settings & Shortcuts modal             |
| `Escape`                         | Close active modal, drawer, or context menu |

---

## 💾 `localStorage` Persistence Details

User state is automatically saved to and restored from browser `localStorage` under the key `soundwave_state_v1` (`src/services/musicService.js` & `src/context/MusicContext.jsx`).

Persisted fields:

- `queueIds`, `currentIndex`, and `currentTime` (playback position in seconds)
- `volume`, `isMuted`, `shuffle`, `repeatMode`, and `playbackRate`
- `likedIds` (saved favorites)
- `playlists` (user-created and modified playlists)
- `recentlyPlayedIds` (up to 12 deduplicated track/episode IDs in reverse chronological order; existing saved arrays are normalized and validated for backward compatibility, while fresh sessions start empty `[]` with no fake history)
- `adaptiveTheme` (Expanded Player adaptive artwork colors preference)

All saved data can be cleared and restored to defaults via **Settings → Reset Local Data** (which resets `recentlyPlayedIds` to `[]`).

---

## 🎵 Audio, Lyrics & Podcast Assets

SoundWave includes 15 playable items defined in `src/services/musicService.js`:

- **8 Local Royalty-Free Music MP3s** (`/public/audio/*.mp3`) paired with 8 `.lrc` files (`/public/lyrics/*.lrc`: 1 vocal time-synced track `track-neon-pulse.lrc` and 7 instrumental marker `.lrc` files) by independent creators (`vibemode`, `Alex Morgan`, `Nastelbom`, `sub_clair`, `Loksii`, `StudioKolomna`).
- **4 Local Podcast Episodes** (`/public/podcasts/*.mp3`) paired with 4 synchronized `.lrc` transcripts (`/public/transcripts/*.lrc`) organized across 2 feeds (_Uploaded Podcasts — Feed A_ and _Uploaded Podcasts — Feed B_).
- **3 Procedural Synthetic Audio Tracks** (`SoundWave Synth`) generated client-side as WAV blobs via `src/utils/audioSynth.js` for zero-CORS offline playback and Web Audio visualization.

---

## ⚠️ Known Limitations & Scope

1. **Synthetic Demo Tracks:** The 3 procedural Web Audio fallback tracks (`Synthetic Demo 01–03`) do not have vocal lyric files and display the unavailable fallback alongside Track Details.
2. **Local Demo Audio & Catalog:** The application uses bundled local audio/podcast MP3s, LRC lyrics/transcripts, and client-side catalog metadata rather than a production streaming backend.
3. **Browser-Local Persistence Only:** All user data (queue, playlists, liked items, listening history, and playback preferences) is stored locally in the browser via `localStorage`; user accounts, authentication, and cloud synchronization are not included.

---

## 👨‍💻 Developer & Connect with Me

**Harshal Patil** — Creator & Developer of SoundWave.

<div align="center">

[![LinkedIn](https://img.shields.io/badge/LinkedIn-harshal--patil--dev-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/harshal-patil-dev)
[![GitHub](https://img.shields.io/badge/GitHub-harshal--patil--dev-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/harshal-patil-dev)
[![Live Project](https://img.shields.io/badge/Live_Project-SoundWave-AB140B?style=for-the-badge&logo=vercel&logoColor=white)](https://soundwave-glynac.vercel.app/)

</div>

- **LinkedIn:** [https://www.linkedin.com/in/harshal-patil-dev](https://www.linkedin.com/in/harshal-patil-dev)
- **GitHub:** [https://github.com/harshal-patil-dev](https://github.com/harshal-patil-dev)
- **Live Demo:** [https://soundwave-glynac.vercel.app/](https://soundwave-glynac.vercel.app/)
- **Portfolio:** `[Add Portfolio Link Here]`
- **Email:** `[Add Email Here]`
- **Demo Video (Loom / MP4):** `[Add Loom / MP4 Demo Link Here]`

---

<div align="center">

If you liked this project, please ⭐ star the repo — it really helps!

[![Star Repo](https://img.shields.io/badge/⭐_Star-SoundWave_Frontend-AB140B?style=for-the-badge)](https://github.com/harshal-patil-dev/SoundWave/stargazers)

</div>
