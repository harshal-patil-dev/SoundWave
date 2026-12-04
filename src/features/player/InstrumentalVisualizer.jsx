import { useEffect, useRef, useState } from "react";
import { useMusic } from "../../context/MusicContext";

const BAR_COUNT = 44;
const WAVE_SAMPLE_COUNT = 80;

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

function colorWithAlpha(colorStr, alpha) {
  const clamped = Math.max(0, Math.min(1, alpha));
  if (!colorStr) {
    return `rgba(255, 179, 167, ${clamped})`;
  }
  const trimmed = colorStr.trim();

  if (trimmed.startsWith("#")) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return `rgba(${r}, ${g}, ${b}, ${clamped})`;
      }
    }
  }

  const rgbMatch = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${clamped})`;
  }

  return `rgba(255, 179, 167, ${clamped})`;
}

function traceSmoothCurve(ctx, points) {
  if (points.length === 0) return;
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    const midY = (prev.y + curr.y) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
}

function sampleSpectrumBin(freqData, normalizedPos) {
  const maxUsableBin = Math.min(freqData.length - 1, 108);
  if (maxUsableBin <= 1) {
    return (freqData[0] || 0) / 255;
  }
  // Map perceptually from bin 0 (sub-bass/bass) through mids & highs
  const binFloat = Math.pow(normalizedPos, 1.35) * maxUsableBin;
  const lowIdx = Math.floor(binFloat);
  const highIdx = Math.min(maxUsableBin, lowIdx + 1);
  const frac = binFloat - lowIdx;
  const interpolated =
    freqData[lowIdx] * (1 - frac) + freqData[highIdx] * frac;

  // Mild perceptual tilt for upper harmonics without inflating silence
  const tilt = 1 + normalizedPos * 0.42;
  return Math.min(1, (interpolated / 255) * tilt);
}

function findRisingZeroCrossing(timeData, maxSearch) {
  const limit = Math.min(timeData.length - 1, maxSearch);
  for (let i = 1; i < limit; i++) {
    if (timeData[i - 1] < 128 && timeData[i] >= 128) {
      return i;
    }
  }
  return 0;
}

function extractWaveformSamples(timeData, targetOut, sampleCount, gain = 1.35) {
  const len = timeData.length;
  if (len < 4) {
    targetOut.fill(0);
    return;
  }

  const triggerIdx = findRisingZeroCrossing(timeData, Math.floor(len * 0.35));
  const span = Math.max(16, len - 1 - triggerIdx);

  // Sample snapshot from live time-domain buffer
  for (let i = 0; i < sampleCount; i++) {
    const pos = triggerIdx + (i / (sampleCount - 1)) * span;
    const lo = Math.floor(pos);
    const hi = Math.min(len - 1, lo + 1);
    const frac = pos - lo;
    const raw =
      ((timeData[lo] * (1 - frac) + timeData[hi] * frac) - 128) / 128;
    targetOut[i] = Math.max(-1, Math.min(1, raw * gain));
  }

  // Light 3-tap spatial smoothing within this single frame (no temporal AC cancellation)
  for (let pass = 0; pass < 2; pass++) {
    let prev = targetOut[0];
    for (let i = 1; i < sampleCount - 1; i++) {
      const curr = targetOut[i];
      const next = targetOut[i + 1];
      targetOut[i] = prev * 0.22 + curr * 0.56 + next * 0.22;
      prev = curr;
    }
  }
}

function InstrumentalVisualizer() {
  const { analyserRef, isPlaying, paletteVersion, adaptiveTheme, currentTrack } =
    useMusic();
  const canvasRef = useRef(null);
  const smoothedBarsRef = useRef(new Float32Array(BAR_COUNT));
  const peakBarsRef = useRef(new Float32Array(BAR_COUNT));
  const lastWaveRef = useRef(new Float32Array(WAVE_SAMPLE_COUNT));
  const waveScratchRef = useRef(new Float32Array(WAVE_SAMPLE_COUNT));
  const waveScaleRef = useRef(0);
  const energyRef = useRef(0);
  const freqBufferRef = useRef(null);
  const timeBufferRef = useRef(null);
  const [mode, setMode] = useState("bars"); // 'bars' | 'wave'

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let animId = null;
    let disposed = false;
    let lastReducedDrawMs = 0;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nextW = Math.floor(rect.width * dpr);
        const nextH = Math.floor(rect.height * dpr);
        if (canvas.width !== nextW || canvas.height !== nextH) {
          canvas.width = nextW;
          canvas.height = nextH;
        }
      }
      return dpr;
    };

    const drawFrame = (timestamp = 0) => {
      if (disposed) return;

      // Throttle reduced-motion mode gently (~12fps) instead of freezing permanently on frame 0
      if (prefersReduced && isPlaying && timestamp > 0) {
        if (timestamp - lastReducedDrawMs < 82) {
          animId = requestAnimationFrame(drawFrame);
          return;
        }
        lastReducedDrawMs = timestamp;
      }

      const dpr = syncCanvasSize();
      const w = canvas.width;
      const h = canvas.height;
      if (w <= 0 || h <= 0) {
        if (isPlaying) {
          animId = requestAnimationFrame(drawFrame);
        }
        return;
      }

      ctx.clearRect(0, 0, w, h);

      const expandedOverlay = canvas.closest(".expanded-player-overlay");
      const styles = getComputedStyle(
        expandedOverlay || document.documentElement
      );
      const vizStart =
        styles.getPropertyValue("--player-viz-start").trim() ||
        "rgba(255, 255, 255, 0.9)";
      const accent =
        styles.getPropertyValue("--player-accent").trim() || "#FFB3A7";
      const vizEnd =
        styles.getPropertyValue("--player-viz-end").trim() || accent;

      const analyser = analyserRef?.current || null;
      let freqData = null;
      let timeData = null;
      let measuredEnergy = 0;
      let rms = 0;

      if (analyser && isPlaying) {
        const binCount = analyser.frequencyBinCount;
        if (!freqBufferRef.current || freqBufferRef.current.length !== binCount) {
          freqBufferRef.current = new Uint8Array(binCount);
        }
        if (!timeBufferRef.current || timeBufferRef.current.length !== binCount) {
          timeBufferRef.current = new Uint8Array(binCount);
        }
        freqData = freqBufferRef.current;
        timeData = timeBufferRef.current;
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        let sumSq = 0;
        for (let i = 0; i < timeData.length; i++) {
          const sample = (timeData[i] - 128) / 128;
          sumSq += sample * sample;
        }
        rms = Math.sqrt(sumSq / timeData.length);

        let specSum = 0;
        const specBins = Math.min(64, freqData.length);
        for (let i = 0; i < specBins; i++) {
          specSum += freqData[i] / 255;
        }
        const specAvg = specBins > 0 ? specSum / specBins : 0;
        measuredEnergy = Math.min(1, Math.max(rms * 2.4, specAvg * 1.25));
      }

      const targetEnergy = isPlaying ? measuredEnergy : 0;
      energyRef.current +=
        (targetEnergy - energyRef.current) * (isPlaying ? 0.25 : 0.12);
      if (!isPlaying && energyRef.current < 0.002) {
        energyRef.current = 0;
      }

      const energy = energyRef.current;

      // Dynamic audio-reactive atmospheric radial backdrop
      const glowRadius = Math.max(w, h) * (0.48 + energy * 0.16);
      const centerGlow = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        w * 0.02,
        w * 0.5,
        h * 0.5,
        glowRadius
      );
      centerGlow.addColorStop(
        0,
        colorWithAlpha(
          accent,
          isPlaying ? 0.07 + (prefersReduced ? energy * 0.06 : energy * 0.18) : 0.03
        )
      );
      centerGlow.addColorStop(
        0.55,
        colorWithAlpha(
          vizEnd,
          isPlaying ? 0.03 + (prefersReduced ? energy * 0.03 : energy * 0.08) : 0.01
        )
      );
      centerGlow.addColorStop(1, "transparent");
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, w, h);

      let needsMoreSettleFrames = !isPlaying && energy > 0;

      if (mode === "wave") {
        const lastWave = lastWaveRef.current;
        const waveScratch = waveScratchRef.current;
        const smoothedBars = smoothedBarsRef.current;
        const midY = h * 0.5;
        const maxAmp = h * 0.39;

        if (isPlaying && timeData) {
          if (rms > 0.0015) {
            const dynamicGain = Math.min(2.4, 0.95 / Math.max(0.18, rms * 2.5));
            extractWaveformSamples(
              timeData,
              waveScratch,
              WAVE_SAMPLE_COUNT,
              dynamicGain
            );
            lastWave.set(waveScratch);
            waveScaleRef.current += (1 - waveScaleRef.current) * 0.45;
          } else {
            waveScaleRef.current += (0 - waveScaleRef.current) * 0.22;
          }
        } else {
          waveScaleRef.current += (0 - waveScaleRef.current) * 0.16;
          if (!isPlaying && waveScaleRef.current > 0.004) {
            needsMoreSettleFrames = true;
          } else if (!isPlaying) {
            waveScaleRef.current = 0;
            lastWave.fill(0);
          }
        }

        // Faint spectral density backdrop behind the waveform
        const halfBars = BAR_COUNT / 2;
        const hPad = 14 * dpr;
        const usableW = Math.max(40, w - hPad * 2);
        const gap = Math.max(2.5 * dpr, usableW * 0.009);
        const barW = Math.max(
          2 * dpr,
          (usableW - gap * (BAR_COUNT - 1)) / BAR_COUNT
        );
        for (let i = 0; i < BAR_COUNT; i++) {
          const distFromCenter =
            Math.abs(i + 0.5 - halfBars) / Math.max(1, halfBars - 0.5);
          let targetBar = 0.025;
          if (isPlaying && freqData) {
            targetBar = Math.max(
              0.03,
              sampleSpectrumBin(freqData, distFromCenter) *
                (1 - distFromCenter * 0.22)
            );
          }
          smoothedBars[i] +=
            (targetBar - smoothedBars[i]) * (isPlaying ? 0.26 : 0.14);
          if (!isPlaying && Math.abs(smoothedBars[i] - 0.025) > 0.002) {
            needsMoreSettleFrames = true;
          } else if (!isPlaying) {
            smoothedBars[i] = 0.025;
          }

          const barH = Math.max(2 * dpr, smoothedBars[i] * h * 0.54);
          const bx = hPad + i * (barW + gap);
          ctx.fillStyle = colorWithAlpha(accent, isPlaying ? 0.11 : 0.045);
          drawRoundedRect(
            ctx,
            bx,
            midY - barH * 0.5,
            barW,
            barH,
            Math.min(barW / 2, 3 * dpr)
          );
          ctx.fill();
        }

        // Subtle center horizon line
        ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.moveTo(hPad, midY);
        ctx.lineTo(w - hPad, midY);
        ctx.stroke();

        const primaryPoints = [];
        const echoPoints = [];
        const drawWidth = w - hPad * 2;
        const scale = waveScaleRef.current;

        for (let i = 0; i < WAVE_SAMPLE_COUNT; i++) {
          const t = i / (WAVE_SAMPLE_COUNT - 1);
          const x = hPad + t * drawWidth;
          const env = Math.pow(Math.sin(t * Math.PI), 0.65);
          const amp = lastWave[i] * scale * maxAmp * env;
          primaryPoints.push({ x, y: midY + amp });
          echoPoints.push({ x, y: midY - amp * 0.6 });
        }

        // Soft filled area under primary wave
        const fillGrad = ctx.createLinearGradient(0, midY - maxAmp, 0, midY + maxAmp);
        fillGrad.addColorStop(0, colorWithAlpha(vizEnd, isPlaying ? 0.24 : 0.06));
        fillGrad.addColorStop(0.5, colorWithAlpha(accent, isPlaying ? 0.12 : 0.03));
        fillGrad.addColorStop(1, colorWithAlpha(vizEnd, 0));

        ctx.beginPath();
        traceSmoothCurve(ctx, primaryPoints);
        ctx.lineTo(w - hPad, midY);
        ctx.lineTo(hPad, midY);
        ctx.closePath();
        ctx.fillStyle = fillGrad;
        ctx.fill();

        // Harmonic echo wave
        ctx.save();
        ctx.strokeStyle = colorWithAlpha(vizEnd, isPlaying ? 0.36 : 0.14);
        ctx.lineWidth = 1.8 * dpr;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        traceSmoothCurve(ctx, echoPoints);
        ctx.stroke();
        ctx.restore();

        // Outer ambient glow stroke
        if (isPlaying && !prefersReduced && energy > 0.02) {
          ctx.save();
          ctx.strokeStyle = colorWithAlpha(
            accent,
            Math.min(0.32, 0.14 + energy * 0.22)
          );
          ctx.lineWidth = 7 * dpr;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          traceSmoothCurve(ctx, primaryPoints);
          ctx.stroke();
          ctx.restore();
        }

        // Crisp primary waveform ribbon
        const strokeGrad = ctx.createLinearGradient(hPad, 0, w - hPad, 0);
        strokeGrad.addColorStop(0, vizStart);
        strokeGrad.addColorStop(0.5, vizEnd);
        strokeGrad.addColorStop(1, vizStart);

        ctx.save();
        ctx.globalAlpha = isPlaying ? 0.96 : 0.45;
        ctx.strokeStyle = strokeGrad;
        ctx.lineWidth = 2.8 * dpr;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        traceSmoothCurve(ctx, primaryPoints);
        ctx.stroke();
        ctx.restore();
      } else {
        const smoothed = smoothedBarsRef.current;
        const peaks = peakBarsRef.current;
        const waveScratch = waveScratchRef.current;
        const horizontalPad = 14 * dpr;
        const usableW = Math.max(40, w - horizontalPad * 2);
        const gap = Math.max(2.5 * dpr, usableW * 0.009);
        const barWidth = Math.max(
          2.2 * dpr,
          (usableW - gap * (BAR_COUNT - 1)) / BAR_COUNT
        );
        const centerY = h * 0.5;
        const maxBarHalfH = h * 0.41;
        const halfCount = BAR_COUNT / 2;

        // Subtle live waveform ribbon behind frequency bars (spatial snapshot, no AC cancellation)
        if (isPlaying && timeData && rms > 0.0015) {
          const ribbonGain = Math.min(2.0, 0.75 / Math.max(0.2, rms * 2.5));
          extractWaveformSamples(
            timeData,
            waveScratch,
            WAVE_SAMPLE_COUNT,
            ribbonGain
          );
          const wavePoints = [];
          for (let i = 0; i < WAVE_SAMPLE_COUNT; i++) {
            const t = i / (WAVE_SAMPLE_COUNT - 1);
            const env = Math.sin(t * Math.PI);
            wavePoints.push({
              x: horizontalPad + t * usableW,
              y: centerY + waveScratch[i] * h * 0.25 * env,
            });
          }
          ctx.save();
          ctx.strokeStyle = colorWithAlpha(vizStart, 0.22);
          ctx.lineWidth = 1.5 * dpr;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          traceSmoothCurve(ctx, wavePoints);
          ctx.stroke();
          ctx.restore();
        }

        // Faint horizon guide line
        ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.moveTo(horizontalPad, centerY);
        ctx.lineTo(w - horizontalPad, centerY);
        ctx.stroke();

        const barGrad = ctx.createLinearGradient(
          0,
          centerY - maxBarHalfH,
          0,
          centerY + maxBarHalfH
        );
        barGrad.addColorStop(0, vizEnd);
        barGrad.addColorStop(0.5, vizStart);
        barGrad.addColorStop(1, vizEnd);

        for (let i = 0; i < BAR_COUNT; i++) {
          // Symmetrical center-mirrored mapping: bass/kick energizes center, mids/highs fan outward
          const distFromCenter =
            Math.abs(i + 0.5 - halfCount) / Math.max(1, halfCount - 0.5);
          const envelope = 1 - Math.pow(distFromCenter, 1.8) * 0.22;

          let target = 0.036 * envelope;
          if (isPlaying && freqData) {
            const level = sampleSpectrumBin(freqData, distFromCenter);
            target = Math.max(0.042, level * envelope);
          }

          const lerp = isPlaying ? (prefersReduced ? 0.2 : 0.34) : 0.14;
          smoothed[i] += (target - smoothed[i]) * lerp;

          if (!isPlaying) {
            if (Math.abs(smoothed[i] - target) > 0.002) {
              needsMoreSettleFrames = true;
            } else {
              smoothed[i] = target;
            }
          }

          if (smoothed[i] > peaks[i]) {
            peaks[i] = smoothed[i];
          } else {
            peaks[i] = Math.max(
              smoothed[i],
              peaks[i] - (isPlaying ? 0.01 : 0.016)
            );
          }

          if (!isPlaying && peaks[i] - smoothed[i] > 0.003) {
            needsMoreSettleFrames = true;
          }

          const halfH = Math.max(2.5 * dpr, smoothed[i] * maxBarHalfH);
          const totalH = halfH * 2;
          const x = horizontalPad + i * (barWidth + gap);
          const y = centerY - halfH;
          const radius = Math.min(barWidth / 2, 4.5 * dpr);

          ctx.fillStyle = barGrad;
          ctx.globalAlpha = isPlaying ? 0.94 : 0.36;
          drawRoundedRect(ctx, x, y, barWidth, totalH, radius);
          ctx.fill();

          if (peaks[i] > 0.1 && (isPlaying || peaks[i] > smoothed[i] + 0.01)) {
            const peakOffset = peaks[i] * maxBarHalfH + 3.5 * dpr;
            const peakH = 2 * dpr;
            ctx.fillStyle = colorWithAlpha(vizStart, isPlaying ? 0.62 : 0.24);
            ctx.globalAlpha = 1;
            drawRoundedRect(
              ctx,
              x,
              centerY - peakOffset - peakH,
              barWidth,
              peakH,
              1 * dpr
            );
            ctx.fill();
            drawRoundedRect(
              ctx,
              x,
              centerY + peakOffset,
              barWidth,
              peakH,
              1 * dpr
            );
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      if (isPlaying || needsMoreSettleFrames) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const handleResize = () => {
      if (!isPlaying) {
        drawFrame();
      }
    };

    drawFrame();

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener("resize", handleResize);
    }

    return () => {
      disposed = true;
      if (animId) cancelAnimationFrame(animId);
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener("resize", handleResize);
      }
    };
  }, [
    analyserRef,
    isPlaying,
    mode,
    paletteVersion,
    adaptiveTheme,
    currentTrack?.id,
  ]);

  return (
    <div
      className={`instrumental-visualizer ${isPlaying ? "is-playing" : "is-paused"}`}
      aria-label="Instrumental audio visualizer"
    >
      <div className="instrumental-viz-header">
        <div className="instrumental-viz-title">
          <strong>Instrumental</strong>
          {currentTrack?.artist && <span>{currentTrack.artist}</span>}
        </div>

        <div
          className="visualizer-modes"
          role="group"
          aria-label="Instrumental visualizer style"
        >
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

      <div className="instrumental-viz-stage">
        <canvas
          ref={canvasRef}
          className="instrumental-viz-canvas"
          aria-label={
            isPlaying
              ? "Animated instrumental audio visualizer"
              : "Instrumental audio visualizer paused"
          }
        />
      </div>

      <p className="instrumental-viz-caption">
        {isPlaying
          ? mode === "wave"
            ? "Live audio waveform"
            : "Live harmonic spectrum"
          : "Playback paused"}
      </p>
    </div>
  );
}

export default InstrumentalVisualizer;
