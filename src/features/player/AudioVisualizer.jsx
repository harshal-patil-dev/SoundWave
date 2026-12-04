import { useEffect, useRef, useState } from "react";
import { useMusic } from "../../context/MusicContext";

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, width, height, radius);
    return;
  }
  const r = Math.min(radius, width / 2, height / 2);
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function AudioVisualizer({ compact = false }) {
  const { analyserRef, isPlaying, paletteVersion, adaptiveTheme, currentTrack } =
    useMusic();
  const canvasRef = useRef(null);
  const [mode, setMode] = useState("bars"); // 'bars' | 'wave'

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let animId = null;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        if (
          canvas.width !== Math.floor(rect.width * dpr) ||
          canvas.height !== Math.floor(rect.height * dpr)
        ) {
          canvas.width = Math.floor(rect.width * dpr);
          canvas.height = Math.floor(rect.height * dpr);
        }
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const expandedOverlay = canvas.closest(".expanded-player-overlay");
      const inDarkExpanded = Boolean(expandedOverlay);
      const styles = getComputedStyle(
        expandedOverlay || document.documentElement
      );
      const primary = inDarkExpanded
        ? styles.getPropertyValue("--player-viz-start").trim() ||
          "rgba(255, 255, 255, 0.86)"
        : styles.getPropertyValue("--primary").trim() || "#AB140B";
      const secondary = inDarkExpanded
        ? styles.getPropertyValue("--player-viz-end").trim() ||
          styles.getPropertyValue("--player-accent").trim() ||
          "#FFB3A7"
        : styles.getPropertyValue("--secondary").trim() || "#FF4D2E";

      const analyser = analyserRef?.current;

      if (mode === "wave" && !compact) {
        const bufferLength = analyser ? analyser.frequencyBinCount : 64;
        const dataArray = new Uint8Array(bufferLength);
        if (analyser && isPlaying) {
          analyser.getByteTimeDomainData(dataArray);
        } else {
          dataArray.fill(128);
        }

        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, primary);
        grad.addColorStop(0.5, secondary);
        grad.addColorStop(1, primary);

        ctx.lineWidth = 2.6 * dpr;
        ctx.strokeStyle = grad;
        ctx.beginPath();

        const sliceWidth = w / bufferLength;
        let x = 0;
        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * h) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.lineTo(w, h / 2);
        ctx.stroke();
      } else {
        const barCount = compact ? 18 : 38;
        const dataArray = analyser
          ? new Uint8Array(analyser.frequencyBinCount)
          : null;
        if (analyser && isPlaying) {
          analyser.getByteFrequencyData(dataArray);
        }

        const gap = (compact ? 3 : 4) * dpr;
        const barWidth = Math.max(2 * dpr, (w - gap * (barCount - 1)) / barCount);

        const grad = ctx.createLinearGradient(0, h, 0, 0);
        grad.addColorStop(0, primary);
        grad.addColorStop(1, secondary);
        ctx.fillStyle = grad;

        for (let i = 0; i < barCount; i++) {
          let val;
          if (dataArray && isPlaying) {
            const binIdx = Math.min(
              dataArray.length - 1,
              Math.floor((i / barCount) * (dataArray.length * 0.72))
            );
            val = dataArray[binIdx] / 255;
          } else {
            val = compact
              ? 0.2 + 0.16 * Math.sin(i * 0.62 + 0.4)
              : 0.12 + 0.08 * Math.sin(i * 0.45);
          }

          const barHeight = Math.max(3 * dpr, val * (h * 0.88));
          const x = i * (barWidth + gap);
          const y = h - barHeight;
          const radius = Math.min(barWidth / 2, 4 * dpr);

          drawRoundedRect(ctx, x, y, barWidth, barHeight, radius);
          ctx.fill();
        }
      }

      if (isPlaying && !prefersReduced) {
        animId = requestAnimationFrame(draw);
      }
    };

    const handleResize = () => {
      if (!isPlaying || prefersReduced) {
        draw();
      }
    };

    draw();
    window.addEventListener("resize", handleResize);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [
    analyserRef,
    isPlaying,
    mode,
    compact,
    paletteVersion,
    adaptiveTheme,
    currentTrack?.id,
  ]);

  if (compact) {
    return (
      <canvas
        ref={canvasRef}
        className="visualizer-canvas-compact"
        aria-label="Live audio spectrum"
      />
    );
  }

  return (
    <div className="visualizer-card">
      <div className="visualizer-header">
        <span>Live Spectrum</span>
        <div className="visualizer-modes" role="group" aria-label="Visualizer mode">
          <button
            type="button"
            className={mode === "bars" ? "active" : ""}
            onClick={() => setMode("bars")}
          >
            Bars
          </button>
          <button
            type="button"
            className={mode === "wave" ? "active" : ""}
            onClick={() => setMode("wave")}
          >
            Wave
          </button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="visualizer-canvas"
        aria-label="Audio frequency visualizer"
      />
    </div>
  );
}

export default AudioVisualizer;
