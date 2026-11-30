import { useState, useRef, useLayoutEffect } from "react";
import { MusicNote } from "@phosphor-icons/react";
import { MediaSkeleton } from "./Skeleton";

function CoverImage({
  src,
  alt = "",
  className = "",
  loading = "lazy",
  rounded = false,
  skeletonTheme = "light",
  ariaHidden = false,
}) {
  const imgRef = useRef(null);
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);

  const hasError = Boolean(src && failedSrc === src);
  const isLoaded = Boolean(src && loadedSrc === src);

  useLayoutEffect(() => {
    const img = imgRef.current;
    if (!src || !img) return;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        setLoadedSrc(src);
      } else {
        setFailedSrc(src);
      }
    }
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`cover-fallback ${rounded ? "round" : ""} ${className}`.trim()}
        role={ariaHidden ? undefined : "img"}
        aria-label={ariaHidden ? undefined : alt || "Audio artwork"}
        aria-hidden={ariaHidden || undefined}
      >
        <MusicNote size={24} weight="duotone" />
      </div>
    );
  }

  return (
    <span
      className={`cover-image-wrap ${rounded ? "round" : ""} ${className}`.trim()}
      aria-hidden={ariaHidden || undefined}
    >
      {!isLoaded && <MediaSkeleton rounded={rounded} theme={skeletonTheme} />}
      <img
        ref={imgRef}
        src={src}
        alt={ariaHidden ? "" : alt}
        className={isLoaded ? "is-loaded" : ""}
        loading={loading}
        decoding="async"
        onLoad={() => setLoadedSrc(src)}
        onError={() => setFailedSrc(src)}
      />
    </span>
  );
}

export default CoverImage;
