import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Layers, Wand2 } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { PageError, PageLoading } from "@/components/common/PageStatus";
import { GenerateCardsDialog } from "@/components/methods/GenerateCardsDialog";
import { MethodCollection } from "@/components/methods/MethodCollection";
import { MethodReview } from "@/components/methods/MethodReview";
import { ReviewSetup, type ReviewPlan } from "@/components/methods/ReviewSetup";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FLASHCARDS_ID, flashcardsSpace } from "@/config/methodSpaces";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { isDue, methodItemsQuery } from "@/lib/data/methodItems";
import { spaceText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";

export const Route = createFileRoute("/_authenticated/flashcards")({
  head: () => ({ meta: [{ title: "Flashcards — Mentalist" }] }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(methodItemsQuery(context.user.id, FLASHCARDS_ID)),
  pendingComponent: PageLoading,
  errorComponent: PageError,
  component: FlashcardsPage,
});

/** A general Anki-style deck: any question and answer, reviewed on a spaced schedule. */
function FlashcardsPage() {
  const { t, tt } = useI18n();
  const user = useSessionUser();
  const { data: items } = useSuspenseQuery(methodItemsQuery(user.id, FLASHCARDS_ID));
  const spec = spaceText(tt, FLASHCARDS_ID, flashcardsSpace);
  const [tab, setTab] = useState("collection");
  const [generating, setGenerating] = useState(false);
  // The deck is captured when a review starts, so saving results doesn't reshuffle it mid-way.
  const [plan, setPlan] = useState<ReviewPlan | null>(null);
  const due = items.filter((i) => isDue(i));

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        eyebrow={t("fc.eyebrow")}
        title={t("fc.title")}
        icon={Layers}
        accent="mint"
        description={t("fc.desc")}
      />

      <div className="flex flex-wrap gap-2">
        <Button variant="soft" onClick={() => setGenerating(true)}>
          <Wand2 aria-hidden="true" /> {t("fc.gen.open")}
        </Button>
      </div>
      <GenerateCardsDialog
        userId={user.id}
        techniqueId={FLASHCARDS_ID}
        open={generating}
        savedCount={items.length}
        onClose={() => setGenerating(false)}
      />

      <Tabs
        value={tab}
        onValueChange={(next) => {
          setTab(next);
          if (next !== "review") setPlan(null);
        }}
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="collection">{t("fc.tab.cards")}</TabsTrigger>
          <TabsTrigger value="review">
            {t("fc.tab.review")}
            {due.length ? ` (${due.length})` : ""}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="collection" className="mt-5">
          <MethodCollection
            userId={user.id}
            techniqueId={FLASHCARDS_ID}
            spec={spec}
            items={items}
            icon={Layers}
          />
        </TabsContent>

        <TabsContent value="review" className="mt-5">
          {plan ? (
            <MethodReview
              key={plan.deck.map((d) => d.id).join()}
              userId={user.id}
              techniqueId={FLASHCARDS_ID}
              spec={spec}
              deck={plan.deck}
              reverse={plan.reverse}
              onExit={() => {
                setPlan(null);
                setTab("collection");
              }}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={Layers}
              title={t("mw.nothing")}
              description={t("mw.nothingText", { noun: spec.noun })}
              action={<Button onClick={() => setTab("collection")}>{t("fc.goCards")}</Button>}
            />
          ) : (
            <ReviewSetup
              spec={spec}
              due={due}
              all={items}
              icon={Layers}
              onStart={(next) => {
                setPlan(next);
                setTab("review");
              }}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
