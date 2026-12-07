import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Mail, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AuthField } from "@/components/auth/AuthField";
import { FormAlert } from "@/components/auth/FormAlert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { friendlyAuthError } from "@/lib/auth/errors";
import { changeEmailSchema, type ChangeEmailValues } from "@/lib/auth/validation";
import {
  collectMyData,
  deleteMyAccount,
  downloadJson,
  requestEmailChange,
} from "@/lib/data/account";
import { useI18n } from "@/lib/i18n/preferences";

/** Change email, download your data, and delete the account. */
export function AccountActions({ userId, email }: { userId: string; email: string }) {
  return (
    <>
      <ChangeEmail email={email} />
      <ExportData userId={userId} email={email} />
      <DeleteAccount email={email} />
    </>
  );
}

function ChangeEmail({ email }: { email: string }) {
  const { t, tk } = useI18n();
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangeEmailValues>({
    resolver: zodResolver(changeEmailSchema),
    mode: "onTouched",
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setSent(false);
    if (values.email.toLowerCase() === email.toLowerCase()) {
      setError("email", { message: t("acct.emailSame") });
      return;
    }
    try {
      await requestEmailChange(values.email);
      setSent(true);
      reset();
    } catch (error) {
      setFormError(friendlyAuthError(error));
    }
  });

  return (
    <section aria-labelledby="acct-email" className="panel space-y-4 p-5 md:p-6">
      <h2
        id="acct-email"
        className="flex items-center gap-2 text-lg font-extrabold text-foreground"
      >
        <Mail className="size-5 text-muted-foreground" aria-hidden="true" />
        {t("acct.emailTitle")}
      </h2>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError ? <FormAlert tone="error">{tk(formError)}</FormAlert> : null}
        {sent ? <FormAlert tone="success">{t("acct.emailSent")}</FormAlert> : null}
        <AuthField
          label={t("acct.emailLabel")}
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={255}
          error={errors.email?.message}
          {...register("email")}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("acct.emailSending") : t("acct.emailSend")}
        </Button>
      </form>
    </section>
  );
}

function ExportData({ userId, email }: { userId: string; email: string }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const data = await collectMyData({ id: userId, email });
      downloadJson(data, `mentalist-export-${new Date().toISOString().slice(0, 10)}.json`);
      toast.success(t("acct.exported"));
    } catch {
      toast.error(t("acct.exportError"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="acct-export" className="panel space-y-3 p-5 md:p-6">
      <h2
        id="acct-export"
        className="flex items-center gap-2 text-lg font-extrabold text-foreground"
      >
        <Download className="size-5 text-muted-foreground" aria-hidden="true" />
        {t("acct.exportTitle")}
      </h2>
      <p className="text-sm text-muted-foreground">{t("acct.exportText")}</p>
      <Button variant="soft" onClick={run} disabled={busy}>
        {busy ? t("acct.exporting") : t("acct.exportBtn")}
      </Button>
    </section>
  );
}

function DeleteAccount({ email }: { email: string }) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const matches = typed.trim().toLowerCase() === email.toLowerCase() && email !== "";

  async function confirm() {
    if (!matches) return;
    setPending(true);
    try {
      await deleteMyAccount();
      queryClient.clear();
      // A full page load drops every bit of in-memory state from the deleted account.
      window.location.assign("/login");
    } catch {
      toast.error(t("acct.deleteError"));
      setPending(false);
    }
  }

  return (
    <section
      aria-labelledby="acct-danger"
      className="panel space-y-3 border-destructive/40 p-5 md:p-6 lg:col-span-2"
    >
      <h2
        id="acct-danger"
        className="flex items-center gap-2 text-lg font-extrabold text-destructive"
      >
        <Trash2 className="size-5" aria-hidden="true" />
        {t("acct.dangerTitle")}
      </h2>
      <p className="text-sm text-muted-foreground">{t("acct.dangerText")}</p>
      <Button
        variant="outline"
        className="border-destructive/50 text-destructive hover:bg-destructive/10"
        onClick={() => {
          setTyped("");
          setOpen(true);
        }}
      >
        {t("acct.deleteBtn")}
      </Button>

      <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("acct.confirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("acct.confirmText")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AuthField
            label={t("acct.confirmLabel")}
            type="email"
            autoComplete="off"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            disabled={pending}
          />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>{t("common.cancel")}</AlertDialogCancel>
            <Button
              onClick={confirm}
              disabled={!matches || pending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {pending ? t("acct.deleting") : t("acct.confirmDelete")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
