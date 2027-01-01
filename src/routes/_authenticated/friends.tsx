import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { ClubPanel } from "@/components/training/ClubPanel";
import { RecordsPanel } from "@/components/training/RecordsPanel";
import { InvitePanel } from "@/components/training/InvitePanel";
import { PeoplePanel } from "@/components/training/PeoplePanel";
import { GiftsPanel } from "@/components/training/GiftsPanel";
import { RankingCard } from "@/components/training/RankingCard";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { useI18n } from "@/lib/i18n/preferences";

export const Route = createFileRoute("/_authenticated/friends")({
  head: () => ({ meta: [{ title: "Friends — Mentalist" }] }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  const user = useSessionUser();
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t("fr.eyebrow")}
        title={t("fr.title")}
        icon={Users}
        accent="mint"
        description={t("fr.desc")}
      />
      <InvitePanel userId={user.id} />
      <PeoplePanel userId={user.id} />
      <ClubPanel userId={user.id} />
      <RecordsPanel userId={user.id} />
      <GiftsPanel userId={user.id} />
      <RankingCard initialScope="friends" />
    </div>
  );
}
