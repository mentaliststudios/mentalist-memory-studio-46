import { createFileRoute } from "@tanstack/react-router";
import { Puzzle } from "lucide-react";

import { ReasoningTest } from "@/components/iq/ReasoningTest";
import { PageHeader } from "@/components/common/PageHeader";
import { useI18n } from "@/lib/i18n/preferences";

export const Route = createFileRoute("/_authenticated/iq-test")({
  head: () => ({ meta: [{ title: "IQ Test — Mentalist" }] }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t("iq.eyebrow")}
        title={t("iq.title")}
        icon={Puzzle}
        description={t("iq.desc")}
      />
      <ReasoningTest />
    </div>
  );
}
