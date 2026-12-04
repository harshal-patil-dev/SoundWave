import { parseLrc, normalizeLyricLines } from "../utils/lrcParser.js";

export const LYRICS_STATUS = Object.freeze({
  IDLE: "idle",
  LOADING: "loading",
  READY: "ready",
  UNAVAILABLE: "unavailable",
  ERROR: "error",
  ABORTED: "aborted",
});

const lyricsCache = new Map();

function createLyricsResult({
  status,
  lines = [],
  metadata = {},
  isInstrumental = false,
  source = null,
  error = null,
  aborted = false,
}) {
  return {
    status,
    lines,
    metadata,
    isInstrumental,
    source,
    error,
    aborted,
  };
}

export function resolveLyricsUrl(rawUrl) {
  const url = typeof rawUrl === "string" ? rawUrl.trim() : "";
  if (!url) return "";

  // Preserve absolute HTTP(S), protocol-relative, data, or blob URLs
  if (/^(?:https?:)?\/\/|^(?:data|blob):/i.test(url)) {
    return url;
  }

  const baseUrl =
    (typeof import.meta !== "undefined" && import.meta.env?.BASE_URL) || "/";
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const cleanRelative = url.replace(/^\/+/, "");

  if (normalizedBase === "/") {
    return `/${cleanRelative}`;
  }

  // Avoid double-prefixing if caller already supplied baseUrl
  if (url.startsWith(normalizedBase)) {
    return url;
  }

  return `${normalizedBase}${cleanRelative}`;
}

export function getTrackTimedTextUrl(track) {
  if (!track) return "";
  if (track.type === "podcast") {
    return resolveLyricsUrl(track.transcriptUrl || track.lyricsUrl);
  }
  return resolveLyricsUrl(track.lyricsUrl);
}

function getCacheKey(track) {
  if (!track?.id) return null;
  const url = getTrackTimedTextUrl(track);
  return `${track.id}::${url || "inline"}`;
}

function resolveInlineLyrics(track) {
  if (!Array.isArray(track?.lyrics) || track.lyrics.length === 0) {
    return null;
  }
  const normalized = normalizeLyricLines(track.lyrics);
  if (normalized.length === 0) {
    return null;
  }
  return createLyricsResult({
    status: LYRICS_STATUS.READY,
    lines: normalized,
    metadata: {},
    source: "inline",
  });
}

function isAbortError(error) {
  return (
    error?.name === "AbortError" ||
    (typeof DOMException !== "undefined" &&
      error instanceof DOMException &&
      error.name === "AbortError")
  );
}

function looksLikeHtmlDocument(contentType, bodyText) {
  if (typeof contentType === "string" && /\btext\/html\b/i.test(contentType)) {
    return true;
  }
  const trimmedStart = (bodyText || "").trimStart().slice(0, 64).toLowerCase();
  return (
    trimmedStart.startsWith("<!doctype html") ||
    trimmedStart.startsWith("<html")
  );
}

/**
 * Synchronously resolve lyrics when inline data exists, lyrics are unavailable,
 * or parsed LRC results are already cached in memory. Returns null when a network
 * fetch for track.lyricsUrl is required.
 */
export function getCachedTrackLyrics(track) {
  if (!track) {
    return createLyricsResult({ status: LYRICS_STATUS.UNAVAILABLE });
  }

  const inlineResult = resolveInlineLyrics(track);
  if (inlineResult) {
    return inlineResult;
  }

  const timedTextUrl = getTrackTimedTextUrl(track);
  if (!timedTextUrl) {
    return createLyricsResult({ status: LYRICS_STATUS.UNAVAILABLE });
  }

  const cacheKey = getCacheKey(track);
  if (cacheKey && lyricsCache.has(cacheKey)) {
    return lyricsCache.get(cacheKey);
  }

  return null;
}

/**
 * Lazily load and parse synchronized lyrics or podcast transcripts for a track.
 * Checks inline track.lyrics first, then in-memory cache, then fetches lyricsUrl / transcriptUrl.
 * Skips network requests when no URL is present and respects AbortSignal.
 */
export async function loadTrackLyrics(track, options = {}) {
  const { signal, fetchImpl = globalThis.fetch } = options;

  const immediate = getCachedTrackLyrics(track);
  if (immediate) {
    return immediate;
  }

  if (signal?.aborted) {
    return createLyricsResult({
      status: LYRICS_STATUS.ABORTED,
      aborted: true,
    });
  }

  const lyricsUrl = getTrackTimedTextUrl(track);
  if (!lyricsUrl) {
    return createLyricsResult({ status: LYRICS_STATUS.UNAVAILABLE });
  }

  if (typeof fetchImpl !== "function") {
    return createLyricsResult({
      status: LYRICS_STATUS.ERROR,
      error: "Fetch API is unavailable in this environment.",
    });
  }

  try {
    const response = await fetchImpl(lyricsUrl, {
      signal,
      credentials: "same-origin",
      headers: {
        Accept: "text/plain, */*",
      },
    });

    if (signal?.aborted) {
      return createLyricsResult({
        status: LYRICS_STATUS.ABORTED,
        aborted: true,
      });
    }

    if (!response || !response.ok) {
      return createLyricsResult({
        status: LYRICS_STATUS.ERROR,
        error: `Failed to load lyrics (HTTP ${response?.status || "error"}).`,
      });
    }

    const contentType = response.headers?.get?.("content-type") || "";
    const rawText = await response.text();

    if (signal?.aborted) {
      return createLyricsResult({
        status: LYRICS_STATUS.ABORTED,
        aborted: true,
      });
    }

    if (looksLikeHtmlDocument(contentType, rawText)) {
      return createLyricsResult({
        status: LYRICS_STATUS.ERROR,
        error: "Invalid lyrics file response (received HTML instead of LRC).",
      });
    }

    if (!rawText.trim()) {
      const emptyResult = createLyricsResult({
        status: LYRICS_STATUS.UNAVAILABLE,
      });
      const cacheKey = getCacheKey(track);
      if (cacheKey) lyricsCache.set(cacheKey, emptyResult);
      return emptyResult;
    }

    const parsed = parseLrc(rawText);
    if (parsed.isInstrumental) {
      const instrumentalResult = createLyricsResult({
        status: LYRICS_STATUS.READY,
        lines: [],
        metadata: parsed.metadata,
        isInstrumental: true,
        source: "lrc",
      });
      const cacheKey = getCacheKey(track);
      if (cacheKey) {
        lyricsCache.set(cacheKey, instrumentalResult);
      }
      return instrumentalResult;
    }

    if (parsed.lines.length === 0) {
      return createLyricsResult({
        status: LYRICS_STATUS.ERROR,
        error: "Lyrics file contains no valid synchronized timestamps.",
      });
    }

    const readyResult = createLyricsResult({
      status: LYRICS_STATUS.READY,
      lines: parsed.lines,
      metadata: parsed.metadata,
      isInstrumental: false,
      source: "lrc",
    });

    const cacheKey = getCacheKey(track);
    if (cacheKey) {
      lyricsCache.set(cacheKey, readyResult);
    }

    return readyResult;
  } catch (err) {
    if (signal?.aborted || isAbortError(err)) {
      return createLyricsResult({
        status: LYRICS_STATUS.ABORTED,
        aborted: true,
      });
    }

    return createLyricsResult({
      status: LYRICS_STATUS.ERROR,
      error: err?.message || "Unable to load synchronized lyrics.",
    });
  }
}

export function clearLyricsCache() {
  lyricsCache.clear();
}
