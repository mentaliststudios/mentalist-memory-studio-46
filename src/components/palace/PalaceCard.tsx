import { Link } from "@tanstack/react-router";
import { ArrowRight, Castle, DoorOpen, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { palaceEnvironments } from "@/config/palace";
import { friendlyDataError } from "@/lib/data/errors";
import { useDeletePalace, type PalaceSummary } from "@/lib/data/palaces";
import { formatShortDate } from "@/lib/data/stats";
import { useI18n } from "@/lib/i18n/preferences";

interface PalaceCardProps {
  palace: PalaceSummary;
  userId: string;
  timeZone: string;
  onEdit: (palace: PalaceSummary) => void;
}

export function PalaceCard({ palace, userId, timeZone, onEdit }: PalaceCardProps) {
  const { t, tp, tt, tk } = useI18n();
  const remove = useDeletePalace(userId);
  const [confirming, setConfirming] = useState(false);
  const template = palaceEnvironments.find((env) => env.id === palace.templateKey);

  async function handleDelete() {
    try {
      await remove.mutateAsync(palace.id);
      toast.success(t("pal.deleted"), { description: palace.name });
      setConfirming(false);
    } catch (error) {
      toast.error(tk(friendlyDataError(error, { linked: t("pal.linked") })) ?? "");
    }
  }

  return (
    <article className="panel flex h-full flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
          <Castle className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-extrabold text-foreground">
            <Link
              to="/memory-palace/$palaceId"
              params={{ palaceId: palace.id }}
              className="rounded-md hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {palace.name}
            </Link>
          </h3>
          <p className="text-xs text-muted-foreground">
            {t("pal.created", { date: formatShortDate(palace.createdAt, timeZone) })}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={t("pal.options", { name: palace.name })}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <MoreHorizontal className="size-5" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl">
            <DropdownMenuItem
              className="cursor-pointer gap-2 font-semibold"
              onSelect={() => onEdit(palace)}
            >
              <Pencil className="size-4" aria-hidden="true" /> {t("pal.edit")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-2 font-semibold text-destructive focus:text-destructive"
              onSelect={() => setConfirming(true)}
            >
              <Trash2 className="size-4" aria-hidden="true" /> {t("pal.delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {palace.description ? (
        <p className="line-clamp-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
          {palace.description}
        </p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <Badge variant="outline" className="gap-1.5">
          <DoorOpen className="size-3.5" aria-hidden="true" />
          {palace.roomCount ? tp("unit.room", palace.roomCount) : t("pal.noRooms")}
        </Badge>
        {template ? (
          <Badge variant="soft">{tt(`env.${template.id}.name`, template.name)}</Badge>
        ) : null}
        <Link
          to="/memory-palace/$palaceId"
          params={{ palaceId: palace.id }}
          className="ml-auto inline-flex items-center gap-1 rounded-md text-sm font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t("pal.open")} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <AlertDialog
        open={confirming}
        onOpenChange={(open) => !remove.isPending && setConfirming(open)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("pal.deleteTitle", { name: palace.name })}</AlertDialogTitle>
            <AlertDialogDescription>{t("pal.deleteText")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>{t("common.keep")}</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {remove.isPending ? t("common.deleting") : t("pal.deleteBtn")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
