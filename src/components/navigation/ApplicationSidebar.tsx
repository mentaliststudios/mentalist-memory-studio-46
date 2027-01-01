import { Link } from "@tanstack/react-router";
import { CalendarDays, Eye, Lightbulb, Puzzle, Users } from "lucide-react";

import { primaryNavigation } from "@/config/navigation";
import { useI18n } from "@/lib/i18n/preferences";
import { AccountMenu } from "./AccountMenu";
import { BrandMark } from "./BrandMark";
import { NavigationItem } from "./NavigationItem";

/** Desktop sidebar (lg+) that collapses to an icon rail on tablets (md). Hidden on phones. */
export function ApplicationSidebar() {
  const { t } = useI18n();
  return (
    <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-3 py-6 md:flex md:w-[5.5rem] lg:w-64 lg:px-4">
      <div className="flex justify-center px-1 lg:justify-start lg:px-2">
        <BrandMark compactOnTablet />
      </div>

      <nav aria-label={t("side.featured")} className="mt-6">
        <ul className="space-y-1.5">
          {(
            [
              { to: "/friends", icon: Users, label: "fab.friends" },
              { to: "/iq-test", icon: Puzzle, label: "fab.iq" },
              { to: "/skills", icon: Eye, label: "fab.mentalist" },
              { to: "/events", icon: CalendarDays, label: "fab.events" },
            ] as const
          ).map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <Link
                to={to}
                title={t(label)}
                className="flex items-center justify-center gap-3 rounded-xl border-2 border-primary/50 bg-rose px-3 py-2.5 text-sm font-extrabold text-foreground shadow-glow transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] lg:justify-start"
              >
                <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                <span className="hidden lg:inline">{t(label)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label={t("sys.mainNav")} className="mt-6 flex-1">
        <ul className="space-y-1.5">
          {primaryNavigation.map((item) => (
            <li key={item.to}>
              <NavigationItem item={item} variant="sidebar" />
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden rounded-2xl bg-surface-2 p-4 lg:block">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground">
          <span className="grid size-7 place-items-center rounded-lg bg-sun text-sun-foreground">
            <Lightbulb className="size-4" aria-hidden="true" />
          </span>
          {t("sys.tipTitle")}
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("sys.tipText")}</p>
      </div>

      <div className="mt-4 border-t border-sidebar-border pt-4">
        <AccountMenu variant="sidebar" />
      </div>
    </aside>
  );
}
