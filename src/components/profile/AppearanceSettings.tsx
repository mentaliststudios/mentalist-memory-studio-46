import { Palette } from "lucide-react";

import { ChoiceTiles } from "@/components/profile/ChoiceTiles";
import { ACCENTS, ACCENT_SWATCH, parseAccent, useAccent, type Accent } from "@/lib/theme/accent";
import { useI18n } from "@/lib/i18n/preferences";
import { parsePreference, useThemePreference, type ThemePreference } from "@/lib/theme/theme";

const DARK = { bg: "#0d0b0c", card: "#1b1618", line: "#3a2a2e" };
const LIGHT = { bg: "#fcf9f7", card: "#ffffff", line: "#eadfdc" };
const RED = "#e5384d";

/** A tiny fixed-colour mock of the app, so each choice shows what it will look like. */
function Mock({ left, right }: { left: typeof DARK; right?: typeof LIGHT }) {
  const half = (c: typeof DARK) => (
    <div className="flex-1 space-y-1.5 p-2" style={{ background: c.bg }}>
      <div className="h-1.5 w-8 rounded-full" style={{ background: RED }} />
      <div
        className="h-6 rounded-md"
        style={{ background: c.card, border: `1px solid ${c.line}` }}
      />
      <div className="h-1.5 w-12 rounded-full" style={{ background: c.line }} />
    </div>
  );
  return (
    <div aria-hidden="true" className="flex h-20 overflow-hidden rounded-xl border border-border">
      {half(left)}
      {right ? half(right) : null}
    </div>
  );
}

export function AppearanceSettings() {
  const { t } = useI18n();
  const { preference, setPreference } = useThemePreference();
  const { accent, setAccent } = useAccent();
  return (
    <section
      aria-labelledby="appearance-settings"
      className="panel space-y-4 p-5 md:p-6 lg:col-span-5"
    >
      <div className="flex items-center gap-2">
        <Palette className="size-5 text-primary" aria-hidden="true" />
        <h2 id="appearance-settings" className="text-lg font-extrabold text-foreground">
          {t("menu.appearance")}
        </h2>
      </div>
      <ChoiceTiles<ThemePreference>
        legend={t("appearance.theme")}
        value={preference}
        onChange={(next) => setPreference(parsePreference(next))}
        choices={[
          {
            value: "dark",
            label: t("menu.dark"),
            hint: t("appearance.darkHint"),
            preview: <Mock left={DARK} />,
          },
          {
            value: "light",
            label: t("menu.light"),
            hint: t("appearance.lightHint"),
            preview: <Mock left={LIGHT} />,
          },
          {
            value: "system",
            label: t("menu.device"),
            hint: t("appearance.systemHint"),
            preview: <Mock left={DARK} right={LIGHT} />,
          },
        ]}
      />
      <ChoiceTiles<Accent>
        legend={t("appearance.accent")}
        value={accent}
        onChange={(next) => setAccent(parseAccent(next))}
        columns="5"
        choices={ACCENTS.map((value) => ({
          value,
          label: t(`appearance.accent.${value}`),
          preview: (
            <div
              aria-hidden="true"
              className="h-10 rounded-xl"
              style={{ background: ACCENT_SWATCH[value] }}
            />
          ),
        }))}
      />
    </section>
  );
}
