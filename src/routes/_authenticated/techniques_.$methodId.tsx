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
  const user = useSessionUser();
  const { data: items } = useSuspenseQuery(methodItemsQuery(user.id, methodId));
  const technique = techniques.find((t) => t.id === methodId);
  const spec = methodSpaces[methodId];
  const [tab, setTab] = useState("collection");
  const [lessonOpen, setLessonOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  // The deck is captured when a review starts, so saving results doesn't reshuffle it mid-way.
  const [deck, setDeck] = useState<MethodItem[] | null>(null);

  if (!technique || !spec) return null;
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
            <ArrowLeft aria-hidden="true" /> All methods
          </Link>
        </Button>
        <PageHeader
          eyebrow="Method"
          title={technique.name}
          icon={technique.icon}
          accent={technique.accent}
          description={technique.description}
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
          <TabsTrigger value="collection">My {spec.plural}</TabsTrigger>
          <TabsTrigger value="review">Review{due.length ? ` (${due.length})` : ""}</TabsTrigger>
          <TabsTrigger value="practice">Practice</TabsTrigger>
          <TabsTrigger value="learn">Learn</TabsTrigger>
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
              title="Nothing to review yet"
              description={`Add a ${spec.noun} first. Reviews bring each one back right before you would forget it.`}
              action={<Button onClick={() => setTab("collection")}>Go to my {spec.plural}</Button>}
            />
          ) : due.length > 0 ? (
            <EmptyState
              icon={technique.icon}
              title={`${due.length} ${due.length === 1 ? spec.noun : spec.plural} due`}
              description="Try to recall each one before you reveal it, then rate yourself honestly."
              action={<Button onClick={() => startReview(false)}>Start review</Button>}
            />
          ) : (
            <EmptyState
              icon={technique.icon}
              title="All caught up"
              description="Nothing is due right now. You can still review early, but the gaps are what build the memory."
              action={
                <Button variant="soft" onClick={() => startReview(true)}>
                  Review everything anyway
                </Button>
              }
            />
          )}
        </TabsContent>

        <TabsContent value="practice" className="mt-5">
          <div className="panel space-y-3 p-5">
            <h2 className="text-lg font-extrabold text-foreground">Guided practice</h2>
            <p className="text-sm text-muted-foreground">
              Short rounds with ready-made material to build the skill. For your own {spec.plural},
              use Review.
            </p>
            <Button onClick={() => setPracticeOpen(true)} disabled={!(methodId in practices)}>
              Start practice
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="learn" className="mt-5">
          <div className="panel space-y-3 p-5">
            <h2 className="text-lg font-extrabold text-foreground">How it works</h2>
            {technique.example ? (
              <p className="text-sm text-muted-foreground">
                <span className="font-bold text-foreground">“{technique.example.cue}”</span>{" "}
                {technique.example.meaning}
              </p>
            ) : null}
            <Button
              variant="soft"
              onClick={() => setLessonOpen(true)}
              disabled={!(methodId in lessons)}
            >
              <PlayCircle aria-hidden="true" /> Watch the tutorial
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
