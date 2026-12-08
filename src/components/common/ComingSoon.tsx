import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import type { MessageKey } from "@/lib/i18n";

interface Props {
  icon: LucideIcon;
  eyebrow: MessageKey;
  title: MessageKey;
  description: MessageKey;
  planned: MessageKey[];
  note: MessageKey;
}

/** A section that is part of the product plan but not built yet. Says so plainly. */
export function ComingSoon({ icon, eyebrow, title, description, planned, note }: Props) {
  const { t } = useI18n();
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t(eyebrow)}
        title={t(title)}
        icon={icon}
        description={t(description)}
        actions={<Badge variant="outline">{t("soon.badge")}</Badge>}
      />
      <section className="panel space-y-4 p-6">
        <h2 className="text-lg font-extrabold text-foreground">{t("soon.planned")}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {planned.map((key) => (
            <li key={key} className="flex items-start gap-2.5 text-[15px] text-muted-foreground">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              {t(key)}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">{t(note)}</p>
      </section>
      <Button asChild variant="soft">
        <Link to="/training">{t("soon.meanwhile")}</Link>
      </Button>
    </div>
  );
}
