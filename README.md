# SoundWave 🎵

### Your Music, Your World.

**SoundWave** is a frontend music and podcast streaming web application built with **React and Vite**. It delivers a responsive listening experience with persistent audio playback, queue and playlist management, music discovery, real-time audio visualization, and browser-based data persistence.

<p align="center">
  <strong>🎧 Listen. Discover. Enjoy.</strong>
</p>

## 🔗 Project Links

| Resource | Link |
|---|---|
| **Live Demo** | [SoundWave – Live on Vercel](https://soundwave-glynac.vercel.app/) |
| **GitHub Repository** | [harshal-patil-dev/SoundWave](https://github.com/harshal-patil-dev/SoundWave) |
| **Demo Video** | Coming soon – walkthrough video will be shared separately |

---

## 📌 Project Overview

The objective of SoundWave is to build a modern music and podcast player that provides continuous playback while users navigate between different pages.

The application combines a persistent audio player, personalized listening sections, interactive playlists, a dynamic queue, and browser-native audio capabilities.

### 🎯 Key Objectives

- Maintain uninterrupted audio playback across application routes.
- Provide mini and expanded player experiences.
- Support music and podcast playback with flexible controls.
- Enable queue management and custom playlists.
- Provide music discovery through search, filters, and detail pages.
- Visualize audio using the Web Audio API.
- Preserve user preferences and listening data using localStorage.
- Deliver a responsive and accessible user interface.

---

## ✨ Features

### 🎧 1. Persistent Audio Player

- Persistent mini player and expanded player.
- Play, pause, previous, and next controls.
- Seek bar and volume control.
- Mute and unmute.
- Shuffle and repeat modes: Off, All, and One.
- Playback speed controls: 1x, 1.25x, 1.5x, and 2x.
- Audio loading and buffering indicators.
- Playback error handling and retry controls.
- Media Session API integration for browser and operating-system media controls.

### 📚 2. Recently Played & Listening History

- Displays recently played music and podcast episodes.
- Automatically updates listening history when playback starts.
- Deduplicates repeated items and moves them to the top.
- Provides an empty state for new users.
- Includes a dedicated Recently Played view in the Library.

### ⏳ 3. Skeleton Loading States

- Reusable Skeleton and MediaSkeleton components.
- Artwork loading placeholders.
- Prevents layout shifts while images load.
- Supports reduced-motion preferences.
- Avoids artificial loading delays for cached content.

### 📋 4. Queue & Playlist Management

- Drag-and-drop queue reordering.
- Move tracks up and down.
- Play next and add to queue.
- Remove individual tracks and clear upcoming tracks.
- Create, rename, edit, and delete playlists.
- Add tracks through context menus and drag-and-drop interactions.

### 🔎 5. Music Discovery & Library

- Home and Explore pages.
- Featured Release and Top Artists sections.
- Recently Played and Listening Highlights.
- Made for You mixes based on local listening activity.
- Instant search.
- Library filters for songs, podcasts, liked items, recent items, collections, and artists.
- Genre filtering and sorting options.
- Dedicated album, artist, podcast, and playlist detail pages.

### 📊 6. Audio Visualizer

- Real-time audio analysis using the Web Audio API.
- HTML Canvas-based visualization.
- AnalyserNode frequency analysis.
- Bars and Wave visualization modes.
- Compact spectrum visualization.
- AudioContext setup with browser compatibility considerations.

### 🎨 7. Adaptive Theme

- Warm cream and crimson global visual identity.
- Extracts dominant and accent colors from album artwork.
- Applies adaptive artwork colors exclusively inside the Expanded Player.
- Optional adaptive theme setting.

### ♿ 8. Accessibility & Keyboard Shortcuts

- Keyboard navigation and media shortcuts.
- Focus trapping in dialogs.
- Escape-key dismissal.
- Scroll locking and focus restoration.
- Background inert handling for overlays.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| React Router DOM | Client-side routing |
| Vite | Development server and production bundler |
| Phosphor Icons | UI and player icons |
| Modular CSS | Styling and responsive layouts |
| HTML5 Audio | Music and podcast playback |
| Web Audio API | Audio processing and visualization |
| HTML Canvas | Real-time visualizer rendering |
| Media Session API | Browser and OS media controls |
| localStorage | Browser-local data persistence |
| ESLint | Code quality and static analysis |

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v20.19+ or v22.12+ recommended)
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/harshal-patil-dev/SoundWave.git
```

### 2. Navigate to the Project

```bash
cd SoundWave
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

The application runs at:

```text
http://localhost:3000/
```

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Run ESLint

```bash
npm run lint
```

---

## 📁 Project Structure

```text
SoundWave/
├── public/
│   ├── audio/
│   ├── images/
│   └── podcasts/
├── src/
│   ├── assets/
│   │   └── images/
│   ├── components/
│   │   ├── common/
│   │   └── layout/
│   ├── context/
│   │   └── MusicContext.jsx
│   ├── features/
│   │   ├── home/
│   │   ├── library/
│   │   ├── music/
│   │   ├── player/
│   │   ├── playlist/
│   │   └── search/
│   ├── hooks/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── styles/
│   ├── utils/
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Space` | Play / Pause |
| `Left` / `J` | Seek backward 5 seconds |
| `Right` / `L` | Seek forward 5 seconds |
| `Shift + Left` | Previous track |
| `Shift + Right` | Next track |
| `Up` / `Down` | Adjust volume |
| `M` | Mute / Unmute |
| `S` | Toggle Shuffle |
| `R` | Cycle Repeat mode |
| `F` | Toggle Expanded Player |
| `Q` | Toggle Queue drawer |
| `?` | Open Settings & Shortcuts |
| `Escape` | Close active modal, drawer, or context menu |

---

## 💾 Data Persistence

SoundWave uses browser `localStorage` to preserve application state between sessions.

The application stores:

- Queue and current playback position.
- Volume and playback preferences.
- Liked tracks.
- User-created playlists.
- Recently played items.
- Adaptive theme preference.

**Storage key:** `soundwave_state_v1`

Users can reset locally stored application data through **Settings → Reset Local Data**.

---

## 🎼 Audio Assets

SoundWave includes 15 playable items:

- **8 local music demo MP3 tracks** from independent creators.
- **4 local podcast MP3 episodes** organized into two podcast feeds.
- **3 procedural synthetic audio tracks** generated in the browser as WAV blobs.

The application uses local audio assets and client-side catalog metadata rather than a production streaming backend.

---

## ⚠️ Known Limitations

1. **Time-Synced Lyrics:** Time-synced scrolling lyrics are not fully implemented. The available local audio tracks do not provide verified timestamped lyric data, so the application displays an unavailable fallback and track details instead of fabricated lyrics.

2. **No Production Streaming Backend:** Audio and catalog data are bundled locally. The project does not include a commercial music streaming API or production streaming infrastructure.

3. **Browser-Local Persistence:** Playlists, queue, favorites, listening history, and preferences are stored in localStorage. User accounts, authentication, and cloud synchronization are not included.

4. **Demo Video:** The walkthrough video is being prepared and will be shared separately.

---

## 🧪 Testing & Deployment

### Verification

- Production build tested successfully using `npm run build`.
- ESLint checks passed using `npm run lint`.
- Main application flows manually tested.
- Application tested locally before deployment.

### Live Deployment

SoundWave is deployed on **Vercel**.

🌐 **Live Application:** [https://soundwave-glynac.vercel.app/](https://soundwave-glynac.vercel.app/)

---

## 👨‍💻 Developer

**Harshal Patil**

- GitHub: [harshal-patil-dev](https://github.com/harshal-patil-dev)
- Project: [SoundWave](https://github.com/harshal-patil-dev/SoundWave)
- Live Demo: [SoundWave on Vercel](https://soundwave-glynac.vercel.app/)

---

<p align="center">
  <strong>SoundWave – Your Music, Your World. 🎵</strong>
</p>