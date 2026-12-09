import { createFileRoute } from "@tanstack/react-router";
import { Eye } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { SkillsHub } from "@/components/skills/SkillsHub";
import { useI18n } from "@/lib/i18n/preferences";

export const Route = createFileRoute("/_authenticated/skills")({
  head: () => ({ meta: [{ title: "Mentalist Skills — Mentalist" }] }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t("sk.eyebrow")}
        title={t("sk.title")}
        icon={Eye}
        description={t("sk.desc")}
      />
      <SkillsHub />
    </div>
  );
}
