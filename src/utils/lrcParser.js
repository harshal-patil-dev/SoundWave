const TIMESTAMP_REGEX = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
const METADATA_TAG_REGEX = /^\[([a-zA-Z]+):(.*)\]$/;
const INLINE_WORD_TIMESTAMP_REGEX = /<\d{1,3}:\d{2}(?:[.:]\d{1,3})?>/g;

function parseTimestampToSeconds(minutesStr, secondsStr, fractionStr = "") {
  const minutes = Number.parseInt(minutesStr, 10);
  const seconds = Number.parseInt(secondsStr, 10);
  if (!Number.isFinite(minutes) || !Number.isFinite(seconds) || seconds >= 60) {
    return null;
  }

  let fractionalSeconds = 0;
  if (fractionStr) {
    // 1 digit -> tenths, 2 digits -> hundredths, 3 digits -> thousandths
    fractionalSeconds =
      Number.parseInt(fractionStr, 10) / Math.pow(10, fractionStr.length);
  }

  return minutes * 60 + seconds + fractionalSeconds;
}

function roundToMillis(seconds) {
  return Math.round(seconds * 1000) / 1000;
}

const INSTRUMENTAL_MARKER_REGEX = /^\[\s*instrumental\s*\]$/i;

function isInstrumentalMarkerText(text) {
  return INSTRUMENTAL_MARKER_REGEX.test((text || "").trim());
}

/**
 * Parse standard LRC text into normalized, time-sorted lyric lines and metadata.
 * Supports [mm:ss], [mm:ss.xx], [mm:ss.xxx], [mm:ss:xx], stacked timestamps,
 * [offset:±ms], skips non-lyric metadata headers cleanly, and detects
 * instrumental-only marker LRC files automatically.
 */
export function parseLrc(lrcContent) {
  if (typeof lrcContent !== "string" || !lrcContent.trim()) {
    return { lines: [], metadata: {}, isInstrumental: false };
  }

  const cleanContent = lrcContent.replace(/^\uFEFF/, "");
  const rawLines = cleanContent.split(/\r?\n/);

  const metadata = {};
  const rawEntries = [];
  let offsetMs = 0;

  for (let rawIdx = 0; rawIdx < rawLines.length; rawIdx++) {
    const trimmed = rawLines[rawIdx].trim();
    if (!trimmed) continue;

    TIMESTAMP_REGEX.lastIndex = 0;
    const timestamps = [];
    let match;

    while ((match = TIMESTAMP_REGEX.exec(trimmed)) !== null) {
      const timeSec = parseTimestampToSeconds(match[1], match[2], match[3]);
      if (timeSec !== null) {
        timestamps.push({
          time: timeSec,
          endIndex: match.index + match[0].length,
        });
      }
    }

    if (timestamps.length === 0) {
      const metaMatch = trimmed.match(METADATA_TAG_REGEX);
      if (metaMatch) {
        const key = metaMatch[1].trim().toLowerCase();
        const value = metaMatch[2].trim();
        if (key === "offset") {
          const parsedOffset = Number.parseInt(value, 10);
          if (Number.isFinite(parsedOffset)) {
            offsetMs = parsedOffset;
            metadata.offset = parsedOffset;
          }
        } else if (value) {
          metadata[key] = value;
        }
      }
      continue;
    }

    const lastEndIndex = timestamps[timestamps.length - 1].endIndex;
    const text = trimmed
      .slice(lastEndIndex)
      .replace(INLINE_WORD_TIMESTAMP_REGEX, "")
      .trim();

    for (const stamp of timestamps) {
      rawEntries.push({
        rawTime: stamp.time,
        text,
        isInstrumental: text.length === 0 || isInstrumentalMarkerText(text),
        order: rawEntries.length,
      });
    }
  }

  const offsetSeconds = offsetMs / 1000;

  const lines = rawEntries
    .map((entry) => ({
      time: roundToMillis(Math.max(0, entry.rawTime - offsetSeconds)),
      text: entry.text,
      isInstrumental: entry.isInstrumental,
      order: entry.order,
    }))
    .sort((a, b) => (a.time !== b.time ? a.time - b.time : a.order - b.order))
    .map(({ time, text, isInstrumental }) => ({
      time,
      text,
      isInstrumental,
    }));

  const hasInstrumentalTitle =
    typeof metadata.ti === "string" &&
    metadata.ti.trim().toLowerCase() === "instrumental";
  const allLinesInstrumental =
    lines.length > 0 && lines.every((line) => line.isInstrumental);
  const hasExplicitMarkerLine = lines.some((line) =>
    isInstrumentalMarkerText(line.text)
  );
  const isInstrumental =
    (hasInstrumentalTitle && (lines.length === 0 || allLinesInstrumental)) ||
    (allLinesInstrumental && hasExplicitMarkerLine);

  if (isInstrumental) {
    return { lines: [], metadata, isInstrumental: true };
  }

  return { lines, metadata, isInstrumental: false };
}

/**
 * Normalize an existing array of inline lyric entries ({ time, text })
 * into the same sorted structure returned by parseLrc.
 */
export function normalizeLyricLines(rawLines) {
  if (!Array.isArray(rawLines) || rawLines.length === 0) {
    return [];
  }

  return rawLines
    .map((item, order) => {
      const time = Number(item?.time);
      if (!Number.isFinite(time) || time < 0) return null;
      const text = typeof item?.text === "string" ? item.text.trim() : "";
      return {
        time: roundToMillis(time),
        text,
        isInstrumental: Boolean(item?.isInstrumental) || text.length === 0,
        order,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a.time !== b.time ? a.time - b.time : a.order - b.order))
    .map(({ time, text, isInstrumental }) => ({
      time,
      text,
      isInstrumental,
    }));
}

/**
 * Binary-search the active lyric line index for the given playback time.
 * Returns -1 when there are no lyrics or playback is before the first cue.
 */
export function findActiveLyricIndex(lines, currentTime) {
  if (
    !Array.isArray(lines) ||
    lines.length === 0 ||
    !Number.isFinite(currentTime) ||
    currentTime < 0
  ) {
    return -1;
  }

  if (currentTime < lines[0].time) {
    return -1;
  }

  let low = 0;
  let high = lines.length - 1;
  let matchIndex = -1;

  while (low <= high) {
    const mid = (low + high) >> 1;
    if (lines[mid].time <= currentTime) {
      matchIndex = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return matchIndex;
}
