import { useState, type ReactNode } from "react";

import { artUrl, BANNER_FIT, hasArt, type ArtName } from "@/lib/art";

interface ArtBannerProps {
  name: ArtName;
  /** Id of the heading, so the section can point at it with aria-labelledby. */
  id: string;
  title: string;
  description: ReactNode;
  /** The plain icon + title header, drawn when the picture is not ready or fails to load. */
  fallback: ReactNode;
}

/** A section header: the picture with the real title written on its nameplate, text below. */
export function ArtBanner({ name, id, title, description, fallback }: ArtBannerProps) {
  const [failed, setFailed] = useState(false);
  const fit = BANNER_FIT[name];
  if (!hasArt(name) || !fit || failed) return <>{fallback}</>;
  return (
    <div className="space-y-2">
      <div
        className="@container relative mx-auto w-full max-w-[340px]"
        style={{ aspectRatio: String(fit.ar) }}
      >
        <img
          src={artUrl(name)}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full"
        />
        <h2
          id={id}
          className="absolute flex items-center justify-center overflow-hidden text-balance text-center font-extrabold leading-tight text-white"
          style={{
            left: `${fit.l}%`,
            top: `${fit.t}%`,
            width: `${fit.w}%`,
            height: `${fit.h}%`,
            fontSize: "6.2cqw",
          }}
        >
          {title}
        </h2>
      </div>
      <div className="text-center text-sm text-muted-foreground">{description}</div>
    </div>
  );
}
