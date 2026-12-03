import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Brain, Castle, DoorOpen, Footprints, Info, Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { PageError, PageLoading } from "@/components/common/PageStatus";
import { SectionHeader } from "@/components/common/SectionHeader";
import { LocationFormDialog, type LocationDialogState } from "@/components/palace/LocationFormDialog";
import { MemoryFormDialog, type MemoryDialogState } from "@/components/palace/MemoryFormDialog";
import { RecallDialog } from "@/components/palace/RecallDialog";
import { RoomCard } from "@/components/palace/RoomCard";
import { RoomFormDialog, type RoomDialogState } from "@/components/palace/RoomFormDialog";
import { WalkthroughDialog } from "@/components/palace/WalkthroughDialog";
import { Button } from "@/components/ui/button";
import { palaceEnvironments } from "@/config/palace";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { friendlyDataError } from "@/lib/data/errors";
import {
  nextSortOrder,
  palaceDetailQuery,
  useCreateStarterRoom,
  type PalaceDetail,
} from "@/lib/data/rooms";
import { pluralize } from "@/lib/data/stats";
import { buildRecallDeck, buildWalkthrough } from "@/lib/palace/study";

// "memory-palace_" opts out of nesting: this page renders on its own, not inside the palace list.
export const Route = createFileRoute("/_authenticated/memory-palace_/$palaceId")({
  head: () => ({
    meta: [{ title: "Palace — Mentalist" }],
  }),
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(palaceDetailQuery(context.user.id, params.palaceId)),
  pendingComponent: PageLoading,
  errorComponent: PageError,
  component: PalaceDetailPage,
});

function BackLink() {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 w-fit">
      <Link to="/memory-palace">
        <ArrowLeft aria-hidden="true" /> All palaces
      </Link>
    </Button>
  );
}

function PalaceDetailPage() {
  const { palaceId } = Route.useParams();
  const user = useSessionUser();
  const { data: palace } = useSuspenseQuery(palaceDetailQuery(user.id, palaceId));

  if (!palace) {
    return (
      <div>
        <BackLink />
        <EmptyState
          icon={Castle}
          accent="blush"
          title="Palace not found"
          description="It may have been deleted, or it isn't part of your account."
          action={
            <Button asChild>
              <Link to="/memory-palace">Back to your palaces</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return <PalaceDetailContent userId={user.id} palace={palace} />;
}

function PalaceDetailContent({ userId, palace }: { userId: string; palace: PalaceDetail }) {
  const [roomDialog, setRoomDialog] = useState<RoomDialogState | null>(null);
  const [locationDialog, setLocationDialog] = useState<LocationDialogState | null>(null);
  const [memoryDialog, setMemoryDialog] = useState<MemoryDialogState | null>(null);
  const [studyMode, setStudyMode] = useState<"walk" | "recall" | null>(null);
  const starterRoom = useCreateStarterRoom(userId, palace.id);

  const stopCount = palace.rooms.reduce((total, room) => total + room.locations.length, 0);
  const memoryCount = palace.rooms.reduce(
    (total, room) =>
      total + room.locations.reduce((sum, stop) => sum + stop.memories.length, 0),
    0,
  );
  const walkthrough = buildWalkthrough(palace);
  const recallDeck = buildRecallDeck(palace);
  const starter = palaceEnvironments.find((env) => env.id === palace.templateKey)?.starter;

  async function handleStarter() {
    if (!starter) return;
    try {
      await starterRoom.mutateAsync({
        name: starter.roomName,
        roomType: starter.roomType,
        stops: starter.stops,
        sortOrder: nextSortOrder(palace.rooms),
      });
      toast.success("Room added with suggested stops", { description: starter.roomName });
    } catch (error) {
      toast.error(friendlyDataError(error));
    }
  }

  return (
    <div className="space-y-8 md:space-y-10">
      <div>
        <BackLink />
        <PageHeader
          eyebrow="Memory Palace"
          title={palace.name}
          icon={Castle}
          description={
            palace.description ??
            "Add rooms and walk through them in order. Each stop is a place to leave a memory."
          }
          actions={
            <div className="flex flex-wrap gap-2">
              {memoryCount ? (
                <>
                  <Button size="lg" variant="outline" onClick={() => setStudyMode("walk")}>
                    <Footprints aria-hidden="true" /> Walk through
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => setStudyMode("recall")}>
                    <Brain aria-hidden="true" /> Test recall
                  </Button>
                </>
              ) : null}
              <Button size="lg" onClick={() => setRoomDialog({ mode: "create" })}>
                <Plus aria-hidden="true" /> Add room
              </Button>
            </div>
          }
        />
      </div>

      <section aria-labelledby="rooms">
        <SectionHeader
          id="rooms"
          title="Rooms and stops"
          description={
            palace.rooms.length
              ? `${pluralize(palace.rooms.length, "room")} · ${pluralize(stopCount, "stop")} · ${pluralize(memoryCount, "memory", "memories")}`
              : undefined
          }
        />
        {palace.rooms.length ? (
          <>
            <ul className="grid gap-4 md:grid-cols-2">
              {palace.rooms.map((room) => (
                <li key={room.id}>
                  <RoomCard
                    userId={userId}
                    palaceId={palace.id}
                    room={room}
                    onEditRoom={(r) => setRoomDialog({ mode: "edit", room: r })}
                    onAddStop={(r) => setLocationDialog({ mode: "create", room: r })}
                    onEditStop={(r, location) =>
                      setLocationDialog({ mode: "edit", room: r, location })
                    }
                    onAddMemory={(r, location) =>
                      setMemoryDialog({ mode: "create", room: r, location })
                    }
                    onEditMemory={(r, location, memory) =>
                      setMemoryDialog({ mode: "edit", room: r, location, memory })
                    }
                  />
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-[13px] text-muted-foreground">
              <Info className="size-4 shrink-0 text-primary" aria-hidden="true" />
              Place memories at your stops, then walk through them and test your recall.
            </p>
          </>
        ) : (
          <EmptyState
            icon={DoorOpen}
            title="No rooms yet"
            description={
              starter
                ? `Start with a ${starter.roomName.toLowerCase()} and a ready-made route of stops, then change anything you like.`
                : "Add your first room, then give it stops to walk through in order."
            }
            action={
              <div className="flex flex-wrap justify-center gap-3">
                {starter ? (
                  <Button onClick={() => void handleStarter()} disabled={starterRoom.isPending}>
                    <Sparkles aria-hidden="true" />
                    {starterRoom.isPending ? "Adding…" : "Use suggested stops"}
                  </Button>
                ) : null}
                <Button
                  variant={starter ? "outline" : "default"}
                  onClick={() => setRoomDialog({ mode: "create" })}
                >
                  <Plus aria-hidden="true" /> Add a room
                </Button>
              </div>
            }
          />
        )}
      </section>

      <RoomFormDialog
        userId={userId}
        palaceId={palace.id}
        nextSortOrder={nextSortOrder(palace.rooms)}
        state={roomDialog}
        onClose={() => setRoomDialog(null)}
      />
      <LocationFormDialog
        userId={userId}
        palaceId={palace.id}
        state={locationDialog}
        onClose={() => setLocationDialog(null)}
      />
      <WalkthroughDialog
        open={studyMode === "walk"}
        steps={walkthrough}
        palaceName={palace.name}
        onClose={() => setStudyMode(null)}
      />
      <RecallDialog
        open={studyMode === "recall"}
        userId={userId}
        deck={recallDeck}
        description={`Walk ${palace.name} from memory. Try to answer before the answer appears.`}
        onClose={() => setStudyMode(null)}
      />
      <MemoryFormDialog
        userId={userId}
        palaceId={palace.id}
        state={memoryDialog}
        onClose={() => setMemoryDialog(null)}
      />
    </div>
  );
}
