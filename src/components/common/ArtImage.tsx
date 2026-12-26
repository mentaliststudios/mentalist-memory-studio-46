import { useState, type CSSProperties, type ReactNode } from "react";

import { artUrl, hasArt, type ArtName } from "@/lib/art";

interface ArtImageProps {
  name: ArtName;
  /** Drawn when the image is not ready or fails to load. */
  fallback: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** A decorative PNG with a built-in fallback. Whatever it shows is also written in text nearby. */
export function ArtImage({ name, fallback, className, style }: ArtImageProps) {
  const [failed, setFailed] = useState<ArtName | null>(null);
  if (!hasArt(name) || failed === name) return <>{fallback}</>;
  return (
    <img
      src={artUrl(name)}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      onError={() => setFailed(name)}
      className={className}
      style={style}
    />
  );
}
