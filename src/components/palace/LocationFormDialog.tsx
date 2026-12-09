import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AuthField } from "@/components/auth/AuthField";
import { FormAlert } from "@/components/auth/FormAlert";
import { MemoryImage } from "@/components/palace/MemoryImage";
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
import { ImageError, MEMORY_IMAGE_TYPES, checkImageFile } from "@/lib/data/memoryImages";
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
  const [file, setFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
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

  // A temporary local preview of the chosen file; always released afterwards.
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const chooseFile = (chosen: File | undefined) => {
    if (!chosen) return;
    try {
      checkImageFile(chosen);
      setFormError(null);
      setFile(chosen);
      setRemoveImage(false);
    } catch (error) {
      setFormError(error instanceof ImageError ? t(`pal.img.err.${error.code}`) : null);
    }
    if (fileInput.current) fileInput.current.value = "";
  };

  useEffect(() => {
    if (!state) return;
    setFormError(null);
    setFile(null);
    setRemoveImage(false);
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
        await update.mutateAsync({
          id: state.location.id,
          ...values,
          image: file,
          oldImagePath: state.location.imagePath,
          removeImage,
        });
        toast.success(t("pal.sf.updated"));
      } else {
        await create.mutateAsync({
          ...values,
          roomId: state.room.id,
          sortOrder: nextSortOrder(state.room.locations),
          image: file,
        });
        toast.success(t("pal.sf.added"), { description: values.name });
      }
      onClose();
    } catch (error) {
      setFormError(
        error instanceof ImageError
          ? t(`pal.img.err.${error.code}`)
          : (tk(friendlyDataError(error)) ?? null),
      );
    }
  });

  const existingPath = state?.mode === "edit" && !removeImage ? state.location.imagePath : null;
  const showsImage = Boolean(preview || existingPath);

  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-lg">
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
          <div className="space-y-2">
            <p className="text-sm font-bold text-foreground">
              {t("pal.sf.photo")}{" "}
              <span className="font-medium text-muted-foreground">{t("common.optional")}</span>
            </p>
            {preview ? (
              <img
                src={preview}
                alt={t("pal.sf.previewAlt")}
                className="max-h-48 w-full rounded-xl object-cover"
              />
            ) : existingPath ? (
              <MemoryImage
                path={existingPath}
                alt={t("pal.sf.previewAlt")}
                className="max-h-48 w-full"
              />
            ) : null}
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInput}
                type="file"
                accept={MEMORY_IMAGE_TYPES.join(",")}
                className="sr-only"
                tabIndex={-1}
                onChange={(event) => chooseFile(event.target.files?.[0])}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => fileInput.current?.click()}
              >
                <ImagePlus aria-hidden="true" />
                {showsImage ? t("pal.img.change") : t("pal.img.add")}
              </Button>
              {showsImage ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={pending}
                  onClick={() => {
                    setFile(null);
                    setRemoveImage(true);
                  }}
                >
                  <Trash2 aria-hidden="true" />
                  {t("pal.img.remove")}
                </Button>
              ) : null}
            </div>
            <p className="text-[13px] text-muted-foreground">{t("pal.sf.photoHint")}</p>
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
