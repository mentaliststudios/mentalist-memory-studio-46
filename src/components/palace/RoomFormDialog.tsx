import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AuthField } from "@/components/auth/AuthField";
import { FormAlert } from "@/components/auth/FormAlert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ROOM_TYPES } from "@/config/rooms";
import { useI18n } from "@/lib/i18n/preferences";
import { friendlyDataError } from "@/lib/data/errors";
import { useCreateRoom, useUpdateRoom, type PalaceRoom } from "@/lib/data/rooms";
import {
  ROOM_NAME_MAX_LENGTH,
  roomSchema,
  type RoomFormInput,
  type RoomValues,
} from "@/lib/data/validation";

export type RoomDialogState = { mode: "create" } | { mode: "edit"; room: PalaceRoom };

interface RoomFormDialogProps {
  userId: string;
  palaceId: string;
  /** sort_order for a new room so it lands after the existing ones. */
  nextSortOrder: number;
  state: RoomDialogState | null;
  onClose: () => void;
}

const selectClass =
  "h-12 w-full rounded-xl border-2 border-border bg-card px-4 text-base text-foreground transition-colors hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 aria-[invalid=true]:border-destructive";

/** Add a room to a palace, or rename / retype an existing one. */
export function RoomFormDialog({
  userId,
  palaceId,
  nextSortOrder,
  state,
  onClose,
}: RoomFormDialogProps) {
  const { t, tt, tk } = useI18n();
  const create = useCreateRoom(userId, palaceId);
  const update = useUpdateRoom(userId, palaceId);
  const [formError, setFormError] = useState<string | null>(null);
  const typeId = useId();
  const isEdit = state?.mode === "edit";
  const pending = create.isPending || update.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoomFormInput, unknown, RoomValues>({
    resolver: zodResolver(roomSchema),
    mode: "onTouched",
    defaultValues: { name: "", roomType: "bedroom" },
  });

  useEffect(() => {
    if (!state) return;
    setFormError(null);
    reset(
      state.mode === "edit"
        ? { name: state.room.name, roomType: state.room.roomType }
        : { name: "", roomType: "bedroom" },
    );
  }, [state, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (!state) return;
    setFormError(null);
    try {
      if (state.mode === "edit") {
        await update.mutateAsync({ id: state.room.id, ...values });
        toast.success(t("pal.rf.updated"));
      } else {
        await create.mutateAsync({ ...values, sortOrder: nextSortOrder });
        toast.success(t("pal.rf.added"), { description: values.name });
      }
      onClose();
    } catch (error) {
      setFormError(tk(friendlyDataError(error)) ?? null);
    }
  });

  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">
            {isEdit ? t("pal.rf.edit") : t("pal.d.addARoom")}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? t("pal.rf.editText") : t("pal.rf.addText")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}
          <AuthField
            label={t("common.name")}
            placeholder={t("pal.rf.namePh")}
            maxLength={ROOM_NAME_MAX_LENGTH + 10}
            autoComplete="off"
            error={errors.name?.message}
            {...register("name")}
          />
          <div className="space-y-2">
            <label htmlFor={typeId} className="text-sm font-bold text-foreground">
              {t("pal.rf.type")}
            </label>
            <select
              id={typeId}
              className={selectClass}
              aria-invalid={errors.roomType ? true : undefined}
              {...register("roomType")}
            >
              {ROOM_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {tt(`room.${type.id}`, type.label)}
                </option>
              ))}
            </select>
            {errors.roomType ? (
              <p className="text-[13px] font-semibold text-destructive">
                {tk(errors.roomType.message)}
              </p>
            ) : null}
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? t("common.saving") : isEdit ? t("common.saveChanges") : t("pal.d.addRoom")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
