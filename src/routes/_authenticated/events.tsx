import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { EventsHub } from "@/components/events/EventsHub";
import { useI18n } from "@/lib/i18n/preferences";

export const Route = createFileRoute("/_authenticated/events")({
  head: () => ({ meta: [{ title: "Events — Mentalist" }] }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t("ev.eyebrow")}
        title={t("ev.title")}
        icon={CalendarDays}
        accent="sun"
        description={t("ev.desc")}
      />
      <EventsHub />
    </div>
  );
}
