import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft, PlayCircle } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { PageError, PageLoading } from "@/components/common/PageStatus";
import { LessonDialog } from "@/components/lessons/LessonDialog";
import { PracticeDialog } from "@/components/lessons/PracticeDialog";
import { MethodCollection } from "@/components/methods/MethodCollection";
import { MethodReview } from "@/components/methods/MethodReview";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lessons } from "@/config/lessons";
import { methodSpaces } from "@/config/methodSpaces";
import { practices } from "@/config/practices";
import { techniques } from "@/config/techniques";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { isDue, methodItemsQuery, type MethodItem } from "@/lib/data/methodItems";
import { spaceText, techniqueText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";

// "techniques_" opts out of nesting: this page renders on its own, not inside the library.
export const Route = createFileRoute("/_authenticated/techniques_/$methodId")({
  head: () => ({ meta: [{ title: "Method — Mentalist" }] }),
  beforeLoad: ({ params }) => {
    if (params.methodId === "memory-palace") throw redirect({ to: "/memory-palace" });
    if (!(params.methodId in methodSpaces)) throw redirect({ to: "/techniques" });
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(methodItemsQuery(context.user.id, params.methodId)),
  pendingComponent: PageLoading,
  errorComponent: PageError,
  component: MethodPage,
});

function MethodPage() {
  const { methodId } = Route.useParams();
  const { t: tr, tp, tt } = useI18n();
  const user = useSessionUser();
  const { data: items } = useSuspenseQuery(methodItemsQuery(user.id, methodId));
  const technique = techniques.find((t) => t.id === methodId);
  const rawSpec = methodSpaces[methodId];
  const spec = rawSpec ? spaceText(tt, methodId, rawSpec) : undefined;
  const [tab, setTab] = useState("collection");
  const [lessonOpen, setLessonOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  // The deck is captured when a review starts, so saving results doesn't reshuffle it mid-way.
  const [deck, setDeck] = useState<MethodItem[] | null>(null);

  if (!technique || !spec) return null;
  const text = techniqueText(tt, technique);
  const due = items.filter((i) => isDue(i));

  const startReview = (all: boolean) => {
    setDeck(all ? items : due);
    setTab("review");
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 w-fit">
          <Link to="/techniques">
            <ArrowLeft aria-hidden="true" /> {tr("mw.all")}
          </Link>
        </Button>
        <PageHeader
          eyebrow={tr("mw.eyebrow")}
          title={text.name}
          icon={technique.icon}
          accent={technique.accent}
          description={text.description}
        />
      </div>

      <Tabs
        value={tab}
        onValueChange={(next) => {
          setTab(next);
          if (next !== "review") setDeck(null);
        }}
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="collection">{tr("mw.tab.mine", { plural: spec.plural })}</TabsTrigger>
          <TabsTrigger value="review">
            {tr("mw.tab.review")}
            {due.length ? ` (${due.length})` : ""}
          </TabsTrigger>
          <TabsTrigger value="practice">{tr("mw.tab.practice")}</TabsTrigger>
          <TabsTrigger value="learn">{tr("mw.tab.learn")}</TabsTrigger>
        </TabsList>

        <TabsContent value="collection" className="mt-5">
          <MethodCollection
            userId={user.id}
            techniqueId={methodId}
            spec={spec}
            items={items}
            icon={technique.icon}
          />
        </TabsContent>

        <TabsContent value="review" className="mt-5">
          {deck ? (
            <MethodReview
              key={deck.map((d) => d.id).join()}
              userId={user.id}
              techniqueId={methodId}
              spec={spec}
              deck={deck}
              onExit={() => {
                setDeck(null);
                setTab("collection");
              }}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={technique.icon}
              title={tr("mw.nothing")}
              description={tr("mw.nothingText", { noun: spec.noun })}
              action={
                <Button onClick={() => setTab("collection")}>
                  {tr("mw.goTo", { plural: spec.plural })}
                </Button>
              }
            />
          ) : due.length > 0 ? (
            <EmptyState
              icon={technique.icon}
              title={tp("mw.dueTitle", due.length, { noun: spec.noun, plural: spec.plural })}
              description={tr("mw.dueText")}
              action={<Button onClick={() => startReview(false)}>{tr("mw.startReview")}</Button>}
            />
          ) : (
            <EmptyState
              icon={technique.icon}
              title={tr("mw.caughtUp")}
              description={tr("mw.caughtUpText")}
              action={
                <Button variant="soft" onClick={() => startReview(true)}>
                  {tr("mw.reviewAnyway")}
                </Button>
              }
            />
          )}
        </TabsContent>

        <TabsContent value="practice" className="mt-5">
          <div className="panel space-y-3 p-5">
            <h2 className="text-lg font-extrabold text-foreground">{tr("mw.guided")}</h2>
            <p className="text-sm text-muted-foreground">
              {tr("mw.guidedText", { plural: spec.plural })}
            </p>
            <Button onClick={() => setPracticeOpen(true)} disabled={!(methodId in practices)}>
              {tr("mw.startPractice")}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="learn" className="mt-5">
          <div className="panel space-y-3 p-5">
            <h2 className="text-lg font-extrabold text-foreground">{tr("mw.how")}</h2>
            {text.example ? (
              <p className="text-sm text-muted-foreground">
                <span className="font-bold text-foreground">“{text.example.cue}”</span>{" "}
                {text.example.meaning}
              </p>
            ) : null}
            <Button
              variant="soft"
              onClick={() => setLessonOpen(true)}
              disabled={!(methodId in lessons)}
            >
              <PlayCircle aria-hidden="true" /> {tr("mw.watch")}
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      <LessonDialog
        techniqueId={lessonOpen ? methodId : null}
        onClose={() => setLessonOpen(false)}
      />
      <PracticeDialog
        techniqueId={practiceOpen ? methodId : null}
        onClose={() => setPracticeOpen(false)}
      />
    </div>
  );
}
