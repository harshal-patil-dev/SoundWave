// Procedural royalty-free WAV audio generator for reliable, zero-CORS playback & Web Audio analysis

const blobUrlCache = new Map();

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function encodeWav(samples, sampleRate) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([view], { type: "audio/wav" });
}

export function getOrCreateTrackAudioUrl(track) {
  if (!track) return "";
  if (blobUrlCache.has(track.id)) {
    return blobUrlCache.get(track.id);
  }

  const sampleRate = 22050;
  // Generate realistic duration matching track.duration (clamped 20s..180s for fast synthesis)
  const durationSec = Math.max(20, Math.min(track.duration || 48, 180));
  const totalSamples = Math.floor(sampleRate * durationSec);
  const samples = new Float32Array(totalSamples);

  const profile = track.synthProfile || {};
  const bpm = profile.bpm || 96;
  const chords = profile.chords || [
    [60, 64, 67, 71],
    [57, 60, 64, 69],
    [62, 65, 69, 72],
    [55, 59, 62, 67],
  ];
  const melodyOffsets = profile.melody || [0, 4, 7, 11, 7, 4, 2, 7];
  const style = profile.style || "synth"; // synth | lofi | jazz | acoustic | podcast

  const beatSec = 60 / bpm;
  const barSec = beatSec * 4;
  const stepSec = beatSec / 2;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const barIndex = Math.floor(t / barSec) % chords.length;
    const chord = chords[barIndex];
    const barPos = (t % barSec) / barSec;

    let mix;

    if (style === "podcast") {
      // Warm broadcast intro chime (first 6s) + calm rhythmic conversational studio bed
      const introWeight = t < 6 ? 1 : 0.35;
      const chordPad =
        0.18 *
        (Math.sin(2 * Math.PI * midiToFreq(chord[0] - 12) * t) * 0.6 +
          Math.sin(2 * Math.PI * midiToFreq(chord[1]) * t) * 0.3 +
          Math.sin(2 * Math.PI * midiToFreq(chord[2]) * t) * 0.25);

      // Gentle simulated voice-cadence formant pulse
      const syllablePhase = (t * 3.6) % 1;
      const pauseGate = Math.sin(t * 0.55) > -0.45 ? 1 : 0.08;
      const cadenceEnv = Math.sin(Math.PI * syllablePhase) * pauseGate;
      const formantPitch = 145 + Math.sin(t * 2.1) * 22 + Math.cos(t * 4.7) * 10;
      const voiceBed =
        0.22 *
        cadenceEnv *
        (Math.sin(2 * Math.PI * formantPitch * t) * 0.6 +
          Math.sin(2 * Math.PI * formantPitch * 2.02 * t) * 0.3 +
          Math.sin(2 * Math.PI * formantPitch * 3.1 * t) * 0.12);

      const chimePos = (t % 2.4) / 2.4;
      const chimeEnv = Math.exp(-chimePos * 5.5) * introWeight;
      const chimeNote = chord[Math.floor(t / 1.2) % chord.length] + 12;
      const chime = 0.14 * chimeEnv * Math.sin(2 * Math.PI * midiToFreq(chimeNote) * t);

      mix = chordPad * introWeight + voiceBed + chime;
    } else {
      // Pad / Rhodes harmony
      const padEnv = 0.75 + 0.25 * Math.sin(Math.PI * barPos);
      let pad = 0;
      for (let c = 0; c < chord.length; c++) {
        const f = midiToFreq(chord[c]);
        pad += Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 2 * t);
      }
      pad = (pad / chord.length) * 0.19 * padEnv;

      // Sub / bass groove
      const bassNote = chord[0] - 24;
      const bassFreq = midiToFreq(bassNote);
      const beatPos = (t % beatSec) / beatSec;
      const bassEnv = Math.exp(-beatPos * (style === "lofi" ? 3.2 : 2.4));
      const bass =
        0.26 *
        bassEnv *
        (Math.sin(2 * Math.PI * bassFreq * t) + 0.35 * Math.sin(2 * Math.PI * bassFreq * 2 * t));

      // Arpeggio / lead motif
      const stepIdx = Math.floor(t / stepSec);
      const stepPos = (t % stepSec) / stepSec;
      const melNote = chord[0] + 12 + melodyOffsets[stepIdx % melodyOffsets.length];
      const melFreq = midiToFreq(melNote);
      const pluckDecay = style === "acoustic" ? 7.5 : style === "jazz" ? 4.8 : 5.5;
      const melEnv = Math.exp(-stepPos * pluckDecay);
      const harmonic =
        style === "synth"
          ? 0.38 * Math.sin(2 * Math.PI * melFreq * 2 * t)
          : 0.22 * Math.sin(2 * Math.PI * melFreq * 3 * t);
      const lead = 0.2 * melEnv * (Math.sin(2 * Math.PI * melFreq * t) + harmonic);

      // Soft kick & hi-hat percussion pulse
      const kickPos = (t % beatSec) / beatSec;
      const kick =
        kickPos < 0.18
          ? 0.32 *
            Math.exp(-kickPos * 24) *
            Math.sin(2 * Math.PI * (120 - kickPos * 420) * t)
          : 0;

      const hatPos = (t % (beatSec / 2)) / (beatSec / 2);
      const hatNoise = Math.sin(i * 12.9898) * 43758.5453;
      const pseudoRand = hatNoise - Math.floor(hatNoise) - 0.5;
      const hat =
        style !== "acoustic" && hatPos < 0.08
          ? 0.08 * Math.exp(-hatPos * 45) * pseudoRand
          : 0;

      mix = pad + bass + lead + kick + hat;
    }

    // Smooth fade-in and fade-out at track boundaries
    const fadeIn = Math.min(1, t / 0.6);
    const fadeOut = Math.min(1, (durationSec - t) / 1.2);
    samples[i] = Math.tanh(mix * 1.15) * 0.72 * fadeIn * fadeOut;
  }

  const blob = encodeWav(samples, sampleRate);
  const url = URL.createObjectURL(blob);
  blobUrlCache.set(track.id, url);
  return url;
}
