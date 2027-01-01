import { Link, useLocation } from "@tanstack/react-router";
import { CalendarDays, Eye, Puzzle, Sparkles, X, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { createLocalStore } from "@/lib/goals/store";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** Whether the person already opened the shortcut once, so the "new" dot can go away. */
const seenStore = createLocalStore<boolean>("mentalist-fab-seen", false, (raw) => raw === true);

/** Pages that are the shortcut's destinations: the button would only get in the way there. */
const HIDDEN_ON = ["/iq-test", "/skills"];

/**
 * Floating shortcut to the two headline features: the IQ Test and Mentalist Skills.
 * It sits above the mobile bottom bar and opens a small panel with both.
 */
export function FeaturedFab() {
  const { t } = useI18n();
  const pathname = useLocation({ select: (l) => l.pathname });
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = seenStore.useValue();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (HIDDEN_ON.includes(pathname)) return null;

  const toggle = () => {
    setOpen((v) => !v);
    if (!seen) setSeen(true);
  };

  return (
    <div
      ref={root}
      className="fixed right-4 z-40 flex flex-col items-end gap-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-6 md:right-6"
    >
      {open ? (
        <ul
          id="featured-panel"
          className="animate-pop w-64 space-y-2 rounded-2xl border border-border bg-card p-3 shadow-lift"
        >
          <li>
            <Link
              to="/iq-test"
              className="flex items-center gap-3 rounded-xl bg-surface-2 p-3 transition-colors hover:bg-rose"
            >
              <Puzzle className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <span className="block text-sm font-extrabold text-foreground">{t("fab.iq")}</span>
                <span className="block text-xs text-muted-foreground">{t("fab.iqText")}</span>
              </span>
            </Link>
          </li>
          <li>
            <Link
              to="/skills"
              className="flex items-center gap-3 rounded-xl bg-surface-2 p-3 transition-colors hover:bg-rose"
            >
              <Eye className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <span className="block text-sm font-extrabold text-foreground">
                  {t("fab.mentalist")}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {t("fab.mentalistText")}
                </span>
              </span>
            </Link>
          </li>
          <li>
            <Link
              to="/friends"
              className="flex items-center gap-3 rounded-xl bg-surface-2 p-3 transition-colors hover:bg-rose"
            >
              <Users className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <span className="block text-sm font-extrabold text-foreground">
                  {t("fab.friends")}
                </span>
                <span className="block text-xs text-muted-foreground">{t("fab.friendsText")}</span>
              </span>
            </Link>
          </li>
          <li>
            <Link
              to="/events"
              className="flex items-center gap-3 rounded-xl bg-surface-2 p-3 transition-colors hover:bg-rose"
            >
              <CalendarDays className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <span className="block text-sm font-extrabold text-foreground">
                  {t("fab.events")}
                </span>
                <span className="block text-xs text-muted-foreground">{t("fab.eventsText")}</span>
              </span>
            </Link>
          </li>
        </ul>
      ) : null}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="featured-panel"
        aria-label={open ? t("fab.close") : t("fab.open")}
        className={cn(
          "relative grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform duration-200 ease-out active:scale-95",
        )}
      >
        {open ? (
          <X className="size-6" aria-hidden="true" />
        ) : (
          <Sparkles className="size-6" aria-hidden="true" />
        )}
        {!seen && !open ? (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full border-2 border-background bg-foreground animate-glow-pulse"
          />
        ) : null}
      </button>
    </div>
  );
}
