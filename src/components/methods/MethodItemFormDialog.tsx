import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, CircleCheck } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { METHOD_FIELD_MAX_LENGTH, type MethodSpace } from "@/config/methodSpaces";
import { friendlyDataError } from "@/lib/data/errors";
import { useSaveMethodItem, type MethodItem } from "@/lib/data/methodItems";
import {
  methodItemSchema,
  type MethodItemFormInput,
  type MethodItemValues,
} from "@/lib/data/validation";
import { useI18n } from "@/lib/i18n/preferences";
import { checkLetters } from "@/lib/methods/checks";

export type MethodDialogState = { mode: "create" } | { mode: "edit"; item: MethodItem };

interface Props {
  userId: string;
  techniqueId: string;
  spec: MethodSpace;
  state: MethodDialogState | null;
  onClose: () => void;
}

const EMPTY: MethodItemFormInput = { prompt: "", answer: "", notes: "" };

/** Create or edit one saved item. Labels and examples come from the method's config. */
export function MethodItemFormDialog({ userId, techniqueId, spec, state, onClose }: Props) {
  const { t, tk } = useI18n();
  const save = useSaveMethodItem(userId, techniqueId);
  const [formError, setFormError] = useState<string | null>(null);
  const notesId = useId();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<MethodItemFormInput, unknown, MethodItemValues>({
    resolver: zodResolver(methodItemSchema),
    mode: "onTouched",
    defaultValues: EMPTY,
  });

  useEffect(() => {
    if (!state) return;
    setFormError(null);
    reset(
      state.mode === "edit"
        ? { prompt: state.item.prompt, answer: state.item.answer, notes: state.item.notes ?? "" }
        : EMPTY,
    );
  }, [state, reset]);

  const isEdit = state?.mode === "edit";
  const letters = spec.check
    ? checkLetters(spec.check, watch("prompt") ?? "", watch("answer") ?? "")
    : null;

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await save.mutateAsync({
        ...(state?.mode === "edit" ? { id: state.item.id } : {}),
        values,
      });
      toast.success(isEdit ? t("mw.f.saved") : t("mw.f.added", { plural: spec.plural }));
      onClose();
    } catch (error) {
      setFormError(tk(friendlyDataError(error)) ?? null);
    }
  });

  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">
            {isEdit ? t("mw.f.edit", { noun: spec.noun }) : t("mw.f.new", { noun: spec.noun })}
          </DialogTitle>
          <DialogDescription>
            {t("mw.f.example", { prompt: spec.example.prompt, answer: spec.example.answer })}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}
          <AuthField
            label={spec.promptLabel}
            hint={spec.promptHint}
            placeholder={spec.promptPlaceholder}
            maxLength={METHOD_FIELD_MAX_LENGTH}
            autoComplete="off"
            autoFocus
            error={errors.prompt?.message}
            {...register("prompt")}
          />
          <AuthField
            label={spec.answerLabel}
            placeholder={spec.answerPlaceholder}
            maxLength={METHOD_FIELD_MAX_LENGTH}
            autoComplete="off"
            error={errors.answer?.message}
            {...register("answer")}
          />
          {letters && letters.ok !== null ? (
            <p
              aria-live="polite"
              className={
                letters.ok
                  ? "flex items-center gap-2 text-[13px] font-bold text-primary"
                  : "flex items-start gap-2 text-[13px] font-semibold text-muted-foreground"
              }
            >
              {letters.ok ? (
                <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
              ) : (
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              )}
              {letters.ok
                ? t("mw.f.match", { letters: letters.expected.join(" ") })
                : t("mw.f.nomatch", { letters: letters.expected.join(" "), noun: spec.noun })}
            </p>
          ) : null}
          <div className="space-y-2">
            <label htmlFor={notesId} className="text-sm font-bold text-foreground">
              {spec.notesLabel}
            </label>
            <Textarea
              id={notesId}
              rows={3}
              maxLength={METHOD_FIELD_MAX_LENGTH}
              placeholder={spec.notesPlaceholder}
              aria-invalid={errors.notes ? true : undefined}
              className="rounded-xl border-2 border-border bg-card px-4 py-3 text-base"
              {...register("notes")}
            />
            {errors.notes ? (
              <p className="text-[13px] font-semibold text-destructive">
                {tk(errors.notes.message)}
              </p>
            ) : null}
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={save.isPending}>
              {t("mw.f.cancel")}
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending
                ? t("mw.f.saving")
                : isEdit
                  ? t("mw.f.saveChanges")
                  : t("mw.f.add", { noun: spec.noun })}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
