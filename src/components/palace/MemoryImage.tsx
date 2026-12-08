import { ImageOff } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useMemoryImageUrl } from "@/lib/data/memoryImages";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** Shows a memory's private image. The alt text is the person's own description when they wrote one. */
export function MemoryImage({
  path,
  alt,
  className,
}: {
  path: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const { t } = useI18n();
  const { data: url, isError, isPending } = useMemoryImageUrl(path);
  if (!path) return null;
  if (isPending) return <Skeleton className={cn("rounded-xl", className)} />;
  if (isError || !url) {
    return (
      <div
        className={cn(
          "grid place-items-center rounded-xl bg-surface-2 text-muted-foreground",
          className,
        )}
      >
        <ImageOff className="size-5" aria-label={t("pal.img.unavailable")} />
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("rounded-xl object-cover", className)}
    />
  );
}
