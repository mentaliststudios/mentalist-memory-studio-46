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
import { useI18n } from "@/lib/i18n/preferences";
import { friendlyDataError } from "@/lib/data/errors";
import {
  nextSortOrder,
  useCreateLocation,
  useUpdateLocation,
  type PalaceLocation,
  type PalaceRoom,
} from "@/lib/data/rooms";
import {
  LOCATION_DESCRIPTION_MAX_LENGTH,
  LOCATION_NAME_MAX_LENGTH,
  locationSchema,
  type LocationFormInput,
  type LocationValues,
} from "@/lib/data/validation";

export type LocationDialogState =
  | { mode: "create"; room: PalaceRoom }
  | { mode: "edit"; room: PalaceRoom; location: PalaceLocation };

interface LocationFormDialogProps {
  userId: string;
  palaceId: string;
  state: LocationDialogState | null;
  onClose: () => void;
}

const textareaClass =
  "min-h-20 w-full resize-y rounded-xl border-2 border-border bg-card px-4 py-3 text-base text-foreground transition-colors placeholder:text-muted-foreground/70 hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 aria-[invalid=true]:border-destructive";

/** Add a stop (landmark) to a room, or edit one. Stops are numbered in walking order. */
export function LocationFormDialog({ userId, palaceId, state, onClose }: LocationFormDialogProps) {
  const { t, tk } = useI18n();
  const create = useCreateLocation(userId, palaceId);
  const update = useUpdateLocation(userId, palaceId);
  const [formError, setFormError] = useState<string | null>(null);
  const descriptionId = useId();
  const isEdit = state?.mode === "edit";
  const pending = create.isPending || update.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LocationFormInput, unknown, LocationValues>({
    resolver: zodResolver(locationSchema),
    mode: "onTouched",
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => {
    if (!state) return;
    setFormError(null);
    reset(
      state.mode === "edit"
        ? { name: state.location.name, description: state.location.description ?? "" }
        : { name: "", description: "" },
    );
  }, [state, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (!state) return;
    setFormError(null);
    try {
      if (state.mode === "edit") {
        await update.mutateAsync({ id: state.location.id, ...values });
        toast.success(t("pal.sf.updated"));
      } else {
        await create.mutateAsync({
          ...values,
          roomId: state.room.id,
          sortOrder: nextSortOrder(state.room.locations),
        });
        toast.success(t("pal.sf.added"), { description: values.name });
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
            {isEdit ? t("pal.sf.edit") : t("pal.sf.add")}
          </DialogTitle>
          <DialogDescription>
            {state ? `${t("pal.sf.in", { room: state.room.name })} ` : ""}
            {t("pal.sf.text")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}
          <AuthField
            label={t("common.name")}
            placeholder={t("pal.sf.namePh")}
            maxLength={LOCATION_NAME_MAX_LENGTH + 10}
            autoComplete="off"
            error={errors.name?.message}
            {...register("name")}
          />
          <div className="space-y-2">
            <label htmlFor={descriptionId} className="text-sm font-bold text-foreground">
              {t("common.notes")}{" "}
              <span className="font-medium text-muted-foreground">{t("common.optional")}</span>
            </label>
            <textarea
              id={descriptionId}
              className={textareaClass}
              placeholder={t("pal.sf.notesPh")}
              maxLength={LOCATION_DESCRIPTION_MAX_LENGTH + 20}
              aria-invalid={errors.description ? true : undefined}
              {...register("description")}
            />
            {errors.description ? (
              <p className="text-[13px] font-semibold text-destructive">
                {tk(errors.description.message)}
              </p>
            ) : null}
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? t("common.saving") : isEdit ? t("common.saveChanges") : t("pal.r.addStop")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
