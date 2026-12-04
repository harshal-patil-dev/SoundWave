import { useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Palette,
  Keyboard,
  ArrowCounterClockwise,
  Gauge,
  WarningCircle,
} from "@phosphor-icons/react";
import { useMusic } from "../../context/MusicContext";
import { useDialogAccessibility } from "../../hooks/useDialogAccessibility";

const SHORTCUTS = [
  { key: "Space", action: "Play / Pause" },
  { key: "Left / J", action: "Seek backward 5s" },
  { key: "Right / L", action: "Seek forward 5s" },
  { key: "Shift + Left / Right", action: "Previous / Next track" },
  { key: "Up / Down", action: "Volume up / down" },
  { key: "M", action: "Mute / Unmute" },
  { key: "S", action: "Toggle Shuffle" },
  { key: "R", action: "Cycle Repeat mode" },
  { key: "F", action: "Toggle Expanded Player" },
  { key: "Q", action: "Toggle Queue drawer" },
  { key: "?", action: "Open Shortcuts & Settings" },
];

function SettingsModal() {
  const { isSettingsOpen } = useMusic();
  if (!isSettingsOpen) return null;
  return <SettingsModalContent />;
}

function SettingsModalContent() {
  const {
    setIsSettingsOpen,
    adaptiveTheme,
    setAdaptiveTheme,
    playbackRate,
    setPlaybackRate,
    resetAllData,
  } = useMusic();

  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const modalRef = useRef(null);
  const resetTriggerBtnRef = useRef(null);
  const resetCancelBtnRef = useRef(null);

  const handleClose = useCallback(() => {
    setIsConfirmingReset(false);
    setIsSettingsOpen(false);
  }, [setIsSettingsOpen]);

  const handleCancelReset = useCallback(() => {
    setIsConfirmingReset(false);
    requestAnimationFrame(() => {
      resetTriggerBtnRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const handleEscapeOrClose = useCallback(() => {
    if (isConfirmingReset) {
      handleCancelReset();
    } else {
      handleClose();
    }
  }, [isConfirmingReset, handleCancelReset, handleClose]);

  useDialogAccessibility({
    isOpen: true,
    containerRef: modalRef,
    onClose: handleEscapeOrClose,
    lockScroll: true,
  });

  const handleConfirmReset = () => {
    resetAllData();
    setIsConfirmingReset(false);
    setIsSettingsOpen(false);
  };

  return createPortal(
    <div
      className="modal-backdrop"
      onClick={handleClose}
      role="presentation"
    >
      <div
        ref={modalRef}
        className="settings-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        tabIndex={-1}
      >
        <div className="modal-header">
          <div>
            <h3 id="settings-modal-title">Settings &amp; Preferences</h3>
            <p className="modal-subtitle">
              Customize playback, adaptive colors, and keyboard controls.
            </p>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={handleClose}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        <div className="settings-section">
          <div className="setting-row">
            <div className="setting-label">
              <span className="setting-icon-badge" aria-hidden="true">
                <Palette size={18} weight="fill" />
              </span>
              <div>
                <strong>Adaptive Album-Art Theme</strong>
                <p>
                  Automatically extract dominant colors from the active track or
                  podcast artwork.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={adaptiveTheme}
              className={`toggle-switch ${adaptiveTheme ? "on" : ""}`}
              onClick={() => setAdaptiveTheme(!adaptiveTheme)}
            >
              <span className="toggle-knob" aria-hidden="true" />
              <span className="toggle-state-text">
                {adaptiveTheme ? "On" : "Off"}
              </span>
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-label">
              <span className="setting-icon-badge" aria-hidden="true">
                <Gauge size={18} weight="bold" />
              </span>
              <div>
                <strong>Default Playback Speed</strong>
                <p>Adjust audio playback speed for music and podcasts.</p>
              </div>
            </div>
            <div className="speed-control" role="group" aria-label="Playback speed">
              {[1, 1.25, 1.5, 2].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  className={playbackRate === rate ? "active" : ""}
                  onClick={() => setPlaybackRate(rate)}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="settings-section">
          <div className="shortcuts-title">
            <Keyboard size={18} weight="bold" />
            <h4>Media Keyboard Shortcuts</h4>
          </div>
          <div className="shortcuts-grid">
            {SHORTCUTS.map((item) => (
              <div key={item.key} className="shortcut-row">
                <span>{item.action}</span>
                <kbd>{item.key}</kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="settings-footer">
          {isConfirmingReset ? (
            <div
              className="reset-confirm-box"
              role="alertdialog"
              aria-labelledby="reset-confirm-title"
            >
              <div className="reset-confirm-copy">
                <WarningCircle size={20} weight="fill" aria-hidden="true" />
                <div>
                  <strong id="reset-confirm-title">
                    Reset Saved Queue &amp; Playlists?
                  </strong>
                  <p>
                    This will clear your saved queue, custom playlists, liked
                    tracks, playback history, and volume settings, restoring
                    SoundWave defaults.
                  </p>
                </div>
              </div>
              <div className="form-row-actions">
                <button
                  ref={resetCancelBtnRef}
                  type="button"
                  className="secondary-btn"
                  onClick={handleCancelReset}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="danger-btn"
                  onClick={handleConfirmReset}
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          ) : (
            <div className="reset-trigger-row">
              <div className="reset-trigger-copy">
                <strong>Reset Local Data</strong>
                <span>Restore default queue, playlists, and preferences.</span>
              </div>
              <button
                ref={resetTriggerBtnRef}
                type="button"
                className="reset-data-btn"
                onClick={() => {
                  setIsConfirmingReset(true);
                  requestAnimationFrame(() => {
                    resetCancelBtnRef.current?.focus({ preventScroll: true });
                  });
                }}
              >
                <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
                <span>Reset Saved Queue &amp; Playlists</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default SettingsModal;
