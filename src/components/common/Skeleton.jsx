function Skeleton({
  variant = "rect",
  theme = "light",
  width,
  height,
  className = "",
  label = null,
}) {
  const style = {};
  if (width !== undefined) style.width = width;
  if (height !== undefined) style.height = height;

  return (
    <span
      className={`sw-skeleton sw-skeleton--${variant} sw-skeleton--${theme} ${className}`.trim()}
      style={Object.keys(style).length > 0 ? style : undefined}
      role={label ? "status" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : "true"}
    />
  );
}

export function MediaSkeleton({ rounded = false, theme = "light", className = "" }) {
  return (
    <Skeleton
      variant={rounded ? "circle" : "rect"}
      theme={theme}
      className={`sw-skeleton-media ${className}`.trim()}
    />
  );
}

export default Skeleton;
