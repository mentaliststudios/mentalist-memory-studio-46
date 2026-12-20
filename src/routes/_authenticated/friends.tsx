import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { RankingCard } from "@/components/training/RankingCard";
import { useI18n } from "@/lib/i18n/preferences";

export const Route = createFileRoute("/_authenticated/friends")({
  head: () => ({ meta: [{ title: "Friends — Mentalist" }] }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t("fr.eyebrow")}
        title={t("fr.title")}
        icon={Users}
        accent="mint"
        description={t("fr.desc")}
      />
      <RankingCard initialScope="friends" />
    </div>
  );
}
