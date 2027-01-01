import { Bell } from "lucide-react";
import { useId } from "react";

import { Switch } from "@/components/ui/switch";
import { reminderStore } from "@/lib/goals/reminders";
import { useI18n } from "@/lib/i18n/preferences";

export function ReminderSettings() {
  const { t } = useI18n();
  const [prefs, setPrefs] = reminderStore.useValue();
  const id = useId();
  return (
    <section aria-labelledby={`${id}-title`} className="panel space-y-3 p-5 md:p-6 lg:col-span-5">
      <div className="flex items-center gap-2">
        <Bell className="size-5 text-primary" aria-hidden="true" />
        <h2 id={`${id}-title`} className="text-lg font-extrabold text-foreground">
          {t("remind.title")}
        </h2>
      </div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={`${id}-switch`} className="text-sm text-muted-foreground">
          {t("remind.desc")}
        </label>
        <Switch
          id={`${id}-switch`}
          checked={prefs.enabled}
          onCheckedChange={(enabled) => setPrefs({ ...prefs, enabled })}
        />
      </div>
    </section>
  );
}
