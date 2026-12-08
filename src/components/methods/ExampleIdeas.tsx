import { Check, Plus } from "lucide-react";
import { toast } from "sonner";

import type { Example } from "@/config/methodSpaces";
import { Button } from "@/components/ui/button";
import { friendlyDataError } from "@/lib/data/errors";
import { METHOD_ITEMS_LIMIT, useSaveMethodItem, type MethodItem } from "@/lib/data/methodItems";
import { useI18n } from "@/lib/i18n/preferences";
import { normalizeText } from "@/lib/lessons/text";

interface Props {
  userId: string;
  techniqueId: string;
  ideas: Example[];
  items: MethodItem[];
}

/** Ready-made examples the person can add with one tap, to see how the method is used. */
export function ExampleIdeas({ userId, techniqueId, ideas, items }: Props) {
  const { t, tk } = useI18n();
  const save = useSaveMethodItem(userId, techniqueId);
  if (ideas.length === 0) return null;
  const saved = new Set(items.map((i) => normalizeText(i.prompt)));
  const full = items.length >= METHOD_ITEMS_LIMIT;

  const add = async (idea: Example) => {
    try {
      await save.mutateAsync({
        values: { prompt: idea.prompt, answer: idea.answer, notes: idea.notes ?? "" },
      });
      toast.success(t("mw.x.added"));
    } catch (error) {
      toast.error(tk(friendlyDataError(error)) ?? "");
    }
  };

  return (
    <details className="panel group p-5">
      <summary className="cursor-pointer text-base font-extrabold text-foreground">
        {t("mw.x.title")}
      </summary>
      <p className="mt-2 text-sm text-muted-foreground">{t("mw.x.text")}</p>
      <ul className="mt-3 space-y-2">
        {ideas.map((idea) => {
          const done = saved.has(normalizeText(idea.prompt));
          return (
            <li key={idea.prompt} className="flex items-center gap-3 rounded-xl bg-surface-2 p-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-foreground [overflow-wrap:anywhere]">
                  {idea.prompt}
                </p>
                <p className="text-sm text-primary [overflow-wrap:anywhere]">{idea.answer}</p>
                {idea.notes ? (
                  <p className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
                    {idea.notes}
                  </p>
                ) : null}
              </div>
              {done ? (
                <span className="flex items-center gap-1 text-xs font-bold text-muted-foreground">
                  <Check className="size-4" aria-hidden="true" /> {t("mw.x.have")}
                </span>
              ) : (
                <Button
                  size="sm"
                  variant="soft"
                  disabled={save.isPending || full}
                  onClick={() => void add(idea)}
                >
                  <Plus aria-hidden="true" /> {t("mw.x.add")}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
