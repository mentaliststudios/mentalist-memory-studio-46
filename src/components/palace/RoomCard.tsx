import {
  ChevronDown,
  ChevronUp,
  DoorOpen,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDeleteDialog } from "@/components/palace/ConfirmDeleteDialog";
import { roomTypeLabel } from "@/config/rooms";
import { friendlyDataError } from "@/lib/data/errors";
import { MemoryImage } from "@/components/palace/MemoryImage";
import { useDeleteMemory, type StopMemory } from "@/lib/data/memories";
import {
  useDeleteLocation,
  useDeleteRoom,
  useReorderLocations,
  type PalaceLocation,
  type PalaceRoom,
} from "@/lib/data/rooms";
import { moveId } from "@/lib/palace/order";
import { useI18n } from "@/lib/i18n/preferences";

interface RoomCardProps {
  userId: string;
  palaceId: string;
  room: PalaceRoom;
  onEditRoom: (room: PalaceRoom) => void;
  onAddStop: (room: PalaceRoom) => void;
  onEditStop: (room: PalaceRoom, location: PalaceLocation) => void;
  onAddMemory: (room: PalaceRoom, location: PalaceLocation) => void;
  onEditMemory: (room: PalaceRoom, location: PalaceLocation, memory: StopMemory) => void;
}

/** A room with its route of stops, numbered in the order you walk through them. */
export function RoomCard({
  userId,
  palaceId,
  room,
  onEditRoom,
  onAddStop,
  onEditStop,
  onAddMemory,
  onEditMemory,
}: RoomCardProps) {
  const { t, tp, tt, tk } = useI18n();
  const removeRoom = useDeleteRoom(userId, palaceId);
  const removeStop = useDeleteLocation(userId, palaceId);
  const reorder = useReorderLocations(userId, palaceId);
  const removeMemory = useDeleteMemory(userId, palaceId);
  const [confirmingRoom, setConfirmingRoom] = useState(false);
  const [stopToDelete, setStopToDelete] = useState<PalaceLocation | null>(null);
  const [memoryToDelete, setMemoryToDelete] = useState<StopMemory | null>(null);

  async function handleDeleteRoom() {
    try {
      await removeRoom.mutateAsync(room.id);
      toast.success(t("pal.r.roomDeleted"), { description: room.name });
      setConfirmingRoom(false);
    } catch (error) {
      toast.error(tk(friendlyDataError(error, { linked: t("pal.r.linkedRoom") })) ?? "");
    }
  }

  async function handleMoveStop(index: number, direction: -1 | 1) {
    const next = moveId(
      room.locations.map((stop) => stop.id),
      index,
      direction,
    );
    if (!next) return;
    try {
      await reorder.mutateAsync(next);
    } catch (error) {
      toast.error(tk(friendlyDataError(error)) ?? "");
    }
  }

  async function handleDeleteStop() {
    if (!stopToDelete) return;
    try {
      await removeStop.mutateAsync({ id: stopToDelete.id, imagePath: stopToDelete.imagePath });
      toast.success(t("pal.r.stopDeleted"), { description: stopToDelete.name });
      setStopToDelete(null);
    } catch (error) {
      toast.error(tk(friendlyDataError(error, { linked: t("pal.r.linkedStop") })) ?? "");
    }
  }

  async function handleDeleteMemory() {
    if (!memoryToDelete) return;
    try {
      await removeMemory.mutateAsync({
        id: memoryToDelete.id,
        imagePath: memoryToDelete.imagePath,
      });
      toast.success(t("pal.r.memDeleted"), { description: memoryToDelete.title });
      setMemoryToDelete(null);
    } catch (error) {
      toast.error(tk(friendlyDataError(error)) ?? "");
    }
  }

  return (
    <article className="panel flex h-full flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
          <DoorOpen className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-extrabold text-foreground">{room.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <Badge variant="soft">
              {tt(`room.${room.roomType}`, roomTypeLabel(room.roomType))}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {room.locations.length ? tp("unit.stop", room.locations.length) : t("pal.r.noStops")}
            </span>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={t("pal.options", { name: room.name })}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <MoreHorizontal className="size-5" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl">
            <DropdownMenuItem
              className="cursor-pointer gap-2 font-semibold"
              onSelect={() => onEditRoom(room)}
            >
              <Pencil className="size-4" aria-hidden="true" /> {t("pal.r.editRoom")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-2 font-semibold text-destructive focus:text-destructive"
              onSelect={() => setConfirmingRoom(true)}
            >
              <Trash2 className="size-4" aria-hidden="true" /> {t("pal.r.deleteRoom")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {room.locations.length ? (
        <ol className="space-y-2">
          {room.locations.map((stop, index) => (
            <li key={stop.id} className="rounded-xl bg-surface-2 px-3 py-2.5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-foreground [overflow-wrap:anywhere]">{stop.name}</p>
                  {stop.description ? (
                    <p className="text-[13px] leading-relaxed whitespace-pre-line text-muted-foreground">
                      {stop.description}
                    </p>
                  ) : null}
                  {stop.imagePath ? (
                    <MemoryImage
                      path={stop.imagePath}
                      alt={t("pal.sf.photoAlt", { name: stop.name })}
                      className="mt-2 max-h-40 w-full"
                    />
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center">
                  {room.locations.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleMoveStop(index, -1)}
                        disabled={index === 0 || reorder.isPending}
                        aria-label={t("pal.r.moveUp", { name: stop.name })}
                        className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <ChevronUp className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveStop(index, 1)}
                        disabled={index === room.locations.length - 1 || reorder.isPending}
                        aria-label={t("pal.r.moveDown", { name: stop.name })}
                        className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <ChevronDown className="size-4" aria-hidden="true" />
                      </button>
                    </>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => onEditStop(room, stop)}
                    aria-label={t("pal.r.editAria", { name: stop.name })}
                    className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStopToDelete(stop)}
                    aria-label={t("pal.r.deleteAria", { name: stop.name })}
                    className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {stop.memories.length ? (
                <ul className="mt-2 space-y-2 pl-9">
                  {stop.memories.map((memory) => (
                    <li
                      key={memory.id}
                      className="flex items-start gap-2 rounded-lg bg-card px-3 py-2 shadow-xs"
                    >
                      {memory.imagePath ? (
                        <MemoryImage
                          path={memory.imagePath}
                          alt={memory.visualAssociation ?? memory.title}
                          className="size-12 shrink-0"
                        />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-foreground [overflow-wrap:anywhere]">
                          {memory.title}
                        </p>
                        {memory.visualAssociation ? (
                          <p className="mt-0.5 line-clamp-2 text-[13px] text-muted-foreground [overflow-wrap:anywhere]">
                            {memory.visualAssociation}
                          </p>
                        ) : null}
                        {memory.recallPrompt ? (
                          <Badge variant="soft" className="mt-1.5">
                            {t("pal.r.practiceQ")}
                          </Badge>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 items-center">
                        <button
                          type="button"
                          onClick={() => onEditMemory(room, stop, memory)}
                          aria-label={t("pal.r.editMemAria", { title: memory.title })}
                          className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-surface-2 hover:text-foreground active:scale-95"
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMemoryToDelete(memory)}
                          aria-label={t("pal.r.deleteMemAria", { title: memory.title })}
                          className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-surface-2 hover:text-destructive active:scale-95"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
              <button
                type="button"
                onClick={() => onAddMemory(room, stop)}
                className="mt-2 ml-9 inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[13px] font-bold text-primary transition-[background-color,transform] duration-150 hover:bg-card active:scale-95"
              >
                <Plus className="size-4" aria-hidden="true" />
                {stop.memories.length ? t("pal.r.addAnother") : t("pal.r.place")}
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-xl border-2 border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">
          {t("pal.r.firstStop")}
        </p>
      )}

      <Button
        variant="soft"
        size="sm"
        className="mt-auto self-start"
        onClick={() => onAddStop(room)}
      >
        <Plus aria-hidden="true" /> {t("pal.r.addStop")}
      </Button>

      <ConfirmDeleteDialog
        open={confirmingRoom}
        onOpenChange={setConfirmingRoom}
        title={t("pal.deleteTitle", { name: room.name })}
        description={t("pal.r.deleteRoomText")}
        confirmLabel={t("pal.r.deleteRoom")}
        pending={removeRoom.isPending}
        onConfirm={() => void handleDeleteRoom()}
      />
      <ConfirmDeleteDialog
        open={stopToDelete !== null}
        onOpenChange={(open) => !open && setStopToDelete(null)}
        title={t("pal.deleteTitle", { name: stopToDelete?.name ?? "" })}
        description={t("pal.r.deleteStopText")}
        confirmLabel={t("pal.r.deleteStopBtn")}
        pending={removeStop.isPending}
        onConfirm={() => void handleDeleteStop()}
      />
      <ConfirmDeleteDialog
        open={memoryToDelete !== null}
        onOpenChange={(open) => !open && setMemoryToDelete(null)}
        title={t("pal.deleteTitle", { name: memoryToDelete?.title ?? "" })}
        description={t("pal.r.deleteMemText")}
        confirmLabel={t("pal.r.deleteMemBtn")}
        pending={removeMemory.isPending}
        onConfirm={() => void handleDeleteMemory()}
      />
    </article>
  );
}
