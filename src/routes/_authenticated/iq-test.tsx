import { createFileRoute } from "@tanstack/react-router";
import { Puzzle } from "lucide-react";

import { ComingSoon } from "@/components/common/ComingSoon";

export const Route = createFileRoute("/_authenticated/iq-test")({
  head: () => ({ meta: [{ title: "IQ Test — Mentalist" }] }),
  component: Page,
});

function Page() {
  return (
    <ComingSoon
      icon={Puzzle}
      eyebrow="iq.eyebrow"
      title="iq.title"
      description="iq.desc"
      planned={["iq.p1", "iq.p2", "iq.p3", "iq.p4"]}
      note="iq.note"
    />
  );
}
