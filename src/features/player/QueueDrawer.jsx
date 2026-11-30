import { useRef } from "react";
import { createPortal } from "react-dom";
import { X, Queue } from "@phosphor-icons/react";
import { useMusic } from "../../context/MusicContext";
import { useDialogAccessibility } from "../../hooks/useDialogAccessibility";
import QueuePanel from "./QueuePanel";

function QueueDrawer() {
  const { isQueueOpen, setIsQueueOpen } = useMusic();
  const drawerRef = useRef(null);

  useDialogAccessibility({
    isOpen: isQueueOpen,
    containerRef: drawerRef,
    onClose: () => setIsQueueOpen(false),
    lockScroll: true,
  });

  if (!isQueueOpen) return null;

  return createPortal(
    <div
      className="drawer-backdrop"
      onClick={() => setIsQueueOpen(false)}
      role="presentation"
    >
      <aside
        ref={drawerRef}
        className="queue-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="queue-drawer-title"
        tabIndex={-1}
      >
        <div className="queue-drawer-header">
          <div className="queue-drawer-title">
            <Queue size={20} weight="bold" aria-hidden="true" />
            <h3 id="queue-drawer-title">Up Next Queue</h3>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setIsQueueOpen(false)}
            aria-label="Close queue"
          >
            <X size={18} />
          </button>
        </div>

        <div className="queue-drawer-body">
          <QueuePanel />
        </div>
      </aside>
    </div>,
    document.body
  );
}

export default QueueDrawer;
