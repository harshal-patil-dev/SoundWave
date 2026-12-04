import { NavLink } from "react-router-dom";
import {
  House,
  Compass,
  Heart,
  MusicNotes,
  GearSix,
  Queue,
} from "@phosphor-icons/react";
import { useMusic } from "../../context/MusicContext";

function Sidebar() {
  const {
    isQueueOpen,
    setIsQueueOpen,
    setIsSettingsOpen,
    queueTracks,
  } = useMusic();

  const navItems = [
    { name: "Home", path: "/", icon: House },
    { name: "Explore", path: "/explore", icon: Compass },
    { name: "Library", path: "/library", icon: Heart },
    { name: "Playlists", path: "/playlists", icon: MusicNotes },
  ];

  return (
    <aside className="sidebar" aria-label="Primary Navigation">
      <NavLink to="/" className="sidebar-brand">
        <img
          src="/images/soundwave-logo.png"
          alt="SoundWave Logo"
          className="sidebar-logo"
        />
        <span>SoundWave</span>
      </NavLink>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/"}
              title={item.name}
              aria-label={item.name}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <Icon size={21} weight="fill" />
              <span className="nav-item-label">{item.name}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          className={`mobile-only-nav-btn ${isQueueOpen ? "active" : ""}`}
          title="Up Next Queue (Q)"
          aria-label="Open Queue"
          onClick={() => setIsQueueOpen(!isQueueOpen)}
        >
          <Queue size={21} weight="fill" />
          <span className="nav-item-label">Queue</span>
        </button>
      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className={isQueueOpen ? "active-util" : ""}
          title={`Queue (${queueTracks.length}) · Shortcut: Q`}
          aria-label="Queue"
          onClick={() => setIsQueueOpen(!isQueueOpen)}
        >
          <Queue size={20} weight="fill" />
          <span className="nav-item-label">Queue</span>
        </button>

        <button
          type="button"
          title="Settings & Shortcuts (?)"
          aria-label="Settings and Shortcuts"
          onClick={() => setIsSettingsOpen(true)}
        >
          <GearSix size={20} weight="fill" />
          <span className="nav-item-label">Settings</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
