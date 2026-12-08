import { createFileRoute, Link } from "@tanstack/react-router";
import { Info, SendHorizontal, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { suggestedPrompts } from "@/config/assistant";
import { accentStyles } from "@/lib/accents";
import {
  ASSISTANT_TOPICS,
  STEPS_PER_TOPIC,
  TOPIC_METHOD,
  TOPIC_ROUTE,
  initialsOf,
  matchTopic,
  parseItems,
  type AssistantTopic,
} from "@/lib/assistant/answers";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({
    meta: [
      { title: "Memory Assistant — Mentalist" },
      {
        name: "description",
        content: "Turn information into memorable associations, mnemonics and Memory Palaces.",
      },
      { property: "og:title", content: "Memory Assistant — Mentalist" },
      {
        property: "og:description",
        content: "Step-by-step guides that turn information into memorable associations.",
      },
    ],
  }),
  component: AssistantPage,
});

const MAX_LENGTH = 2000;

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  /** User text. */
  text?: string;
  /** Assistant: the guided answer to show (null = no answer for this text). */
  topic?: AssistantTopic | null;
  /** Assistant: letters of the listed items, when the person listed some. */
  letters?: string[];
}

function AssistantPage() {
  const { t, tt } = useI18n();
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [showAll, setShowAll] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    if (chat.length === 0) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "end" });
  }, [chat.length]);

  function ask(text: string, topic: AssistantTopic | null) {
    const items = topic === "mnemonic" ? parseItems(text) : [];
    const letters = items.length >= 2 ? initialsOf(items) : [];
    setChat((all) => [
      ...all,
      { id: nextId.current++, role: "user", text },
      {
        id: nextId.current++,
        role: "assistant",
        topic,
        ...(letters.length >= 2 ? { letters } : {}),
      },
    ]);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    ask(text, matchTopic(text));
    setMessage("");
  }

  const topicPrompt = (topic: AssistantTopic) =>
    tt(
      `asst.prompt.${ASSISTANT_TOPICS.indexOf(topic)}`,
      suggestedPrompts[ASSISTANT_TOPICS.indexOf(topic)]?.text ?? "",
    );

  return (
    <div className="mx-auto max-w-3xl space-y-6 md:space-y-8">
      <PageHeader
        eyebrow={t("asst.eyebrow")}
        title={t("asst.title")}
        icon={Sparkles}
        description={t("asst.description")}
        actions={<Badge variant="sun">{t("asst.badge")}</Badge>}
      />

      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-sun bg-sun/30 p-4 text-sm leading-relaxed text-foreground"
      >
        <Info className="mt-0.5 size-5 shrink-0 text-sun-foreground" aria-hidden="true" />
        <p>
          <span className="font-bold">{t("asst.noteStrong")}</span>
          {t("asst.noteBody")}
        </p>
      </div>

      <section aria-labelledby="assistant-start" className="panel overflow-hidden">
        {chat.length === 0 ? (
          <>
            <div className="relative px-5 pt-10 pb-6 text-center md:px-8">
              <div className="pointer-events-none absolute inset-0 bg-dots opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
              <div className="relative">
                <span className="mx-auto grid size-16 animate-pop place-items-center rounded-2xl bg-primary text-primary-foreground shadow-press">
                  <Sparkles className="size-8" aria-hidden="true" />
                </span>
                <h2 id="assistant-start" className="mt-5 text-2xl font-extrabold text-foreground">
                  {t("asst.heading")}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  {t("asst.sub")}
                </p>
              </div>
            </div>

            <ul className="grid gap-2.5 px-5 pb-6 sm:grid-cols-2 md:px-8">
              {suggestedPrompts.map((p, i) => {
                if (!showAll && i >= 6) return null;
                const text = tt(`asst.prompt.${i}`, p.text);
                return (
                  <li key={p.text}>
                    <button
                      type="button"
                      onClick={() => ask(text, ASSISTANT_TOPICS[i] ?? null)}
                      className="group flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left text-sm font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:border-rose hover:bg-card hover:shadow-card"
                    >
                      <span
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-lg",
                          accentStyles[p.accent].icon,
                        )}
                      >
                        <p.icon className="size-[18px]" aria-hidden="true" />
                      </span>
                      {text}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="px-5 pb-6 text-center md:px-8">
              <Button variant="ghost" size="sm" onClick={() => setShowAll((v) => !v)}>
                {showAll ? t("asst.less") : t("asst.more")}
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-4 px-5 py-6 md:px-8">
            <div className="flex items-center justify-between gap-3">
              <h2 id="assistant-start" className="text-lg font-extrabold text-foreground">
                {t("asst.log")}
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setChat([])}>
                {t("asst.clear")}
              </Button>
            </div>
            <div role="log" aria-live="polite" aria-label={t("asst.log")} className="space-y-4">
              {chat.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
                      <span className="sr-only">{t("asst.you")}: </span>
                      {m.text}
                    </p>
                  </div>
                ) : (
                  <div
                    key={m.id}
                    className="animate-rise max-w-[95%] space-y-3 rounded-2xl rounded-bl-md bg-surface-2 p-4"
                  >
                    <p className="sr-only">{t("asst.assistant")}</p>
                    {m.topic ? (
                      <GuidedAnswer topic={m.topic} letters={m.letters} />
                    ) : (
                      <div className="space-y-3">
                        <h3 className="font-extrabold text-foreground">
                          {t("asst.fallbackTitle")}
                        </h3>
                        <p className="text-sm text-muted-foreground">{t("asst.fallbackText")}</p>
                        <ul className="flex flex-wrap gap-2">
                          {ASSISTANT_TOPICS.map((topic) => (
                            <li key={topic}>
                              <Button
                                variant="soft"
                                size="sm"
                                onClick={() => ask(topicPrompt(topic), topic)}
                              >
                                {t(`asst.a.${topic}.title` as MessageKey)}
                              </Button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ),
              )}
              <div ref={endRef} />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="border-t border-border bg-background p-3 md:p-4">
          <label htmlFor="assistant-input" className="sr-only">
            {t("asst.label")}
          </label>
          <div className="flex items-end gap-2 rounded-2xl border-2 border-border bg-card p-2 transition-colors focus-within:border-primary">
            <textarea
              id="assistant-input"
              ref={inputRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={MAX_LENGTH}
              rows={2}
              placeholder={t("asst.placeholder")}
              className="max-h-48 min-h-12 flex-1 resize-none bg-transparent px-2 py-1.5 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <Button
              type="submit"
              size="icon"
              aria-label={t("asst.send")}
              disabled={!message.trim()}
            >
              <SendHorizontal aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-2 px-1 text-xs text-muted-foreground">{t("asst.preview")}</p>
        </form>
      </section>
    </div>
  );
}

/** One guided answer: a title, four numbered steps and a link to practice the method. */
function GuidedAnswer({
  topic,
  letters,
}: {
  topic: AssistantTopic;
  letters: string[] | undefined;
}) {
  const { t } = useI18n();
  const method = TOPIC_METHOD[topic];
  const route = TOPIC_ROUTE[topic] ?? "/memory-palace";
  return (
    <div className="space-y-3">
      <h3 className="font-extrabold text-foreground">{t(`asst.a.${topic}.title` as MessageKey)}</h3>
      <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground marker:font-bold marker:text-primary">
        {Array.from({ length: STEPS_PER_TOPIC }, (_, i) => (
          <li key={i}>{t(`asst.a.${topic}.s${i}` as MessageKey)}</li>
        ))}
      </ol>
      {letters && letters.length >= 2 ? (
        <p className="rounded-xl bg-card px-3 py-2 text-sm text-foreground">
          {t("asst.initials", { count: letters.length, letters: letters.join(" ") })}
        </p>
      ) : null}
      <Button asChild variant="soft" size="sm">
        {method ? (
          <Link to="/techniques/$methodId" params={{ methodId: method }}>
            {t(`asst.a.${topic}.cta` as MessageKey)}
          </Link>
        ) : (
          <Link to={route}>{t(`asst.a.${topic}.cta` as MessageKey)}</Link>
        )}
      </Button>
    </div>
  );
}
