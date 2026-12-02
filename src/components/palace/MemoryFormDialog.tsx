import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useState, type ComponentProps } from "react";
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
import { friendlyDataError } from "@/lib/data/errors";
import { useCreateMemory, useUpdateMemory, type StopMemory } from "@/lib/data/memories";
import type { PalaceLocation, PalaceRoom } from "@/lib/data/rooms";
import {
  MEMORY_RECALL_MAX_LENGTH,
  MEMORY_SOURCE_MAX_LENGTH,
  MEMORY_TITLE_MAX_LENGTH,
  MEMORY_TRICK_MAX_LENGTH,
  memorySchema,
  type MemoryFormInput,
  type MemoryValues,
} from "@/lib/data/validation";

export type MemoryDialogState =
  | { mode: "create"; room: PalaceRoom; location: PalaceLocation }
  | { mode: "edit"; room: PalaceRoom; location: PalaceLocation; memory: StopMemory };

interface MemoryFormDialogProps {
  userId: string;
  palaceId: string;
  state: MemoryDialogState | null;
  onClose: () => void;
}

const EMPTY: MemoryFormInput = {
  title: "",
  sourceText: "",
  visualAssociation: "",
  mnemonic: "",
  recallPrompt: "",
  recallAnswer: "",
};

const textareaClass =
  "min-h-20 w-full resize-y rounded-xl border-2 border-border bg-card px-4 py-3 text-base text-foreground transition-colors placeholder:text-muted-foreground/70 hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 aria-[invalid=true]:border-destructive";

interface TextAreaFieldProps extends Omit<ComponentProps<"textarea">, "id"> {
  label: string;
  hint?: string;
  error?: string | undefined;
}

function TextAreaField({ label, hint, error, ...props }: TextAreaFieldProps) {
  const id = useId();
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-bold text-foreground">
        {label}
      </label>
      <textarea
        id={id}
        className={textareaClass}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...props}
      />
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-[13px] text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-[13px] font-semibold text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Place a memory at a stop, or edit one. Everything except the title is optional. */
export function MemoryFormDialog({ userId, palaceId, state, onClose }: MemoryFormDialogProps) {
  const create = useCreateMemory(userId, palaceId);
  const update = useUpdateMemory(userId, palaceId);
  const [formError, setFormError] = useState<string | null>(null);
  const isEdit = state?.mode === "edit";
  const pending = create.isPending || update.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MemoryFormInput, unknown, MemoryValues>({
    resolver: zodResolver(memorySchema),
    mode: "onTouched",
    defaultValues: EMPTY,
  });

  useEffect(() => {
    if (!state) return;
    setFormError(null);
    if (state.mode === "edit") {
      const m = state.memory;
      reset({
        title: m.title,
        sourceText: m.sourceText ?? "",
        visualAssociation: m.visualAssociation ?? "",
        mnemonic: m.mnemonic ?? "",
        recallPrompt: m.recallPrompt ?? "",
        recallAnswer: m.recallAnswer ?? "",
      });
    } else {
      reset(EMPTY);
    }
  }, [state, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (!state) return;
    setFormError(null);
    try {
      if (state.mode === "edit") {
        await update.mutateAsync({ id: state.memory.id, ...values });
        toast.success("Memory updated");
      } else {
        await create.mutateAsync({ ...values, locationId: state.location.id });
        toast.success("Memory placed", { description: values.title });
      }
      onClose();
    } catch (error) {
      setFormError(friendlyDataError(error));
    }
  });

  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">
            {isEdit ? "Edit memory" : "Place a memory"}
          </DialogTitle>
          <DialogDescription>
            {state ? `At “${state.location.name}” in ${state.room.name}. ` : ""}
            Picture it vividly at this spot. Only the title is required.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}
          <AuthField
            label="What do you want to remember?"
            placeholder="Capital of Australia: Canberra"
            maxLength={MEMORY_TITLE_MAX_LENGTH + 10}
            autoComplete="off"
            error={errors.title?.message}
            {...register("title")}
          />
          <TextAreaField
            label="The image in your mind"
            hint="Make it vivid, odd, or funny. That is what makes it stick."
            placeholder="A kangaroo in a can-can dance on the lamp"
            maxLength={MEMORY_TRICK_MAX_LENGTH + 20}
            error={errors.visualAssociation?.message}
            {...register("visualAssociation")}
          />
          <TextAreaField
            label="Memory trick (optional)"
            placeholder="Can-berra sounds like “can” plus “bear”"
            maxLength={MEMORY_TRICK_MAX_LENGTH + 20}
            error={errors.mnemonic?.message}
            {...register("mnemonic")}
          />
          <TextAreaField
            label="Full text (optional)"
            placeholder="Paste or type the full material here"
            maxLength={MEMORY_SOURCE_MAX_LENGTH + 50}
            error={errors.sourceText?.message}
            {...register("sourceText")}
          />
          <fieldset className="space-y-5 rounded-xl bg-surface-2 p-4">
            <legend className="px-1 text-sm font-extrabold text-foreground">
              Practice question (optional)
            </legend>
            <AuthField
              label="Question"
              placeholder="What is the capital of Australia?"
              maxLength={MEMORY_RECALL_MAX_LENGTH + 10}
              autoComplete="off"
              error={errors.recallPrompt?.message}
              {...register("recallPrompt")}
            />
            <AuthField
              label="Answer"
              placeholder="Canberra"
              maxLength={MEMORY_RECALL_MAX_LENGTH + 10}
              autoComplete="off"
              error={errors.recallAnswer?.message}
              {...register("recallAnswer")}
            />
          </fieldset>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : isEdit ? "Save changes" : "Place memory"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
