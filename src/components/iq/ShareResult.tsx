import { Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { canvasToBlob, drawShareCard, type ShareCard } from "@/lib/iq/shareImage";
import { useI18n } from "@/lib/i18n/preferences";

/** Saves the result as a picture, or opens the phone's share sheet when it can. */
export function ShareResult({ card, text }: { card: ShareCard; text: string }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);

  const share = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      drawShareCard(canvas, card);
      const blob = await canvasToBlob(canvas);
      if (!blob) throw new Error("no image");
      const file = new File([blob], "mentalist-result.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(t("iq.shareSaved"));
    } catch (error) {
      // Closing the share sheet is not an error.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        toast.error(t("iq.shareError"));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="soft" onClick={() => void share()} disabled={busy}>
      <Share2 aria-hidden="true" />
      {t("iq.share")}
    </Button>
  );
}
