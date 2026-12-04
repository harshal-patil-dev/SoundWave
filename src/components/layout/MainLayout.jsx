import { createPortal } from "react-dom";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import PlayerBar from "./PlayerBar";
import ExpandedPlayer from "../../features/player/ExpandedPlayer";
import QueueDrawer from "../../features/player/QueueDrawer";
import TrackContextMenu from "../common/TrackContextMenu";
import SettingsModal from "../common/SettingsModal";
import { useMusic } from "../../context/MusicContext";

function MainLayout() {
  const { toast } = useMusic();

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content">
        <Topbar />

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      <PlayerBar />
      <ExpandedPlayer />
      <QueueDrawer />
      <TrackContextMenu />
      <SettingsModal />

      {toast &&
        createPortal(
          <div className="app-toast" role="status" aria-live="polite">
            {toast}
          </div>,
          document.body
        )}
    </div>
  );
}

export default MainLayout;
